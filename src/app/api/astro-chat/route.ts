import { NextRequest, NextResponse } from "next/server";
import { buildChatSystemInstruction, extractUserConfirmedFacts } from "@/engine/chatPrompt";
import { detectConsultationIntent } from "@/engine/chatContext";
import { detectAstroQueryDomain, retrieveGroundedAstroKnowledge } from "@/lib/ragRetriever";
import { arbitratePredictiveQuery } from "@/engine/predictiveArbitrator";
import { buildConsultationState, formatConsultationStateBlock } from "@/engine/consultationState";
import { formatClientMemoryPromptContext } from "@/engine/clientMemoryVault";
import { checkRateLimit, extractClientIp } from "@/lib/rateLimiter";
import { detectPromptInjection, sanitizeUserMessage } from "@/lib/promptGuard";

interface OpenAICompatConfig {
  provider: "openrouter" | "siliconflow";
  endpoint: string;
  apiKey: string;
  models: string[];
  extraHeaders?: Record<string, string>;
  messages: Array<{ role: string; content: string }>;
  stream: boolean;
  detectedDomain: string;
  arbitrationResult: any;
  ragSources: Array<{ title: string; source: string; category: string }>;
}

async function tryOpenAICompatibleProvider(config: OpenAICompatConfig): Promise<Response | null> {
  let lastErr = "";
  for (const modelName of config.models) {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort("upstream_timeout"), 15_000);
    try {
      const res = await fetch(config.endpoint, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${config.apiKey}`,
          "Content-Type": "application/json",
          ...(config.extraHeaders || {}),
        },
        body: JSON.stringify({
          model: modelName,
          messages: config.messages,
          temperature: 0.3,
          max_tokens: 4096,
          stream: config.stream,
        }),
        signal: controller.signal,
      });
      clearTimeout(timeoutId);

      if (res.status === 401 || res.status === 403) {
        lastErr = `Auth error (${res.status})`;
        break; // Non-retryable credential failure
      }

      if (!res.ok) {
        lastErr = await res.text();
        continue;
      }

      if (config.stream && res.body) {
        const encoder = new TextEncoder();
        const decoder = new TextDecoder();
        const upstreamReader = res.body.getReader();
        let streamCancelled = false;

        const safeEnqueue = (ctrl: ReadableStreamDefaultController<Uint8Array>, payload: string) => {
          if (streamCancelled) return;
          try {
            ctrl.enqueue(encoder.encode(payload));
          } catch {
            streamCancelled = true;
          }
        };

        const readable = new ReadableStream<Uint8Array>({
          async start(ctrl) {
            const metaPayload = JSON.stringify({
              type: "meta",
              model: modelName,
              provider: config.provider,
              domain: config.detectedDomain,
              arbitration: config.arbitrationResult,
              ragSources: config.ragSources,
            });
            safeEnqueue(ctrl, `data: ${metaPayload}\n\n`);

            let buffer = "";
            try {
              while (!streamCancelled) {
                const { done, value } = await upstreamReader.read();
                if (done || streamCancelled) break;
                buffer += decoder.decode(value, { stream: true });
                const lines = buffer.split("\n");
                buffer = lines.pop() || "";
                for (const line of lines) {
                  const trimmed = line.trim();
                  if (!trimmed.startsWith("data:")) continue;
                  const jsonStr = trimmed.slice(5).trim();
                  if (!jsonStr || jsonStr === "[DONE]") continue;
                  try {
                    const parsed = JSON.parse(jsonStr);
                    const deltaText = parsed.choices?.[0]?.delta?.content || "";
                    if (deltaText) {
                      safeEnqueue(
                        ctrl,
                        `data: ${JSON.stringify({ type: "chunk", text: deltaText, model: modelName })}\n\n`
                      );
                    }
                  } catch {
                    // Partial SSE line
                  }
                }
              }
            } catch (readErr) {
              if (!streamCancelled) console.warn(`[${config.provider} SSE] Read warning:`, readErr);
            } finally {
              if (!streamCancelled) {
                safeEnqueue(ctrl, `data: ${JSON.stringify({ type: "done", model: modelName })}\n\n`);
                try {
                  ctrl.close();
                } catch {}
              }
            }
          },
          cancel() {
            streamCancelled = true;
            upstreamReader.cancel().catch(() => {});
          },
        });

        return new Response(readable, {
          headers: {
            "Content-Type": "text/event-stream; charset=utf-8",
            "Cache-Control": "no-cache, no-transform",
            Connection: "keep-alive",
          },
        });
      }

      const data = await res.json();
      const replyText =
        data.choices?.[0]?.message?.content ||
        "I could not synthesize an astrological reading at this moment.";
      return NextResponse.json({
        reply: replyText,
        model: modelName,
        provider: config.provider,
        arbitration: config.arbitrationResult,
        ragSources: config.ragSources,
      });
    } catch (err: any) {
      clearTimeout(timeoutId);
      lastErr = err?.message || `${config.provider} fetch failed`;
    }
  }
  console.warn(`${config.provider} exhausted:`, lastErr);
  return null;
}

export async function POST(req: NextRequest) {
  try {
    // ── Rate Limiting ─────────────────────────────────────────────────────────
    const clientIp = extractClientIp(req.headers);
    const rateLimit = checkRateLimit(`astro-chat:${clientIp}`, 12, 60_000); // 12 msgs/min per IP
    if (!rateLimit.allowed) {
      return NextResponse.json(
        {
          error: "TOO_MANY_REQUESTS",
          message: "You are sending messages too quickly. Please wait a moment before continuing.",
        },
        {
          status: 429,
          headers: {
            "Retry-After": String(rateLimit.retryAfterSec),
            "X-RateLimit-Remaining": "0",
          },
        }
      );
    }

    const body = await req.json();
    const {
      messages,
      astroDossier,
      userApiKey,
      natalEphemeris,
      transitEphemeris,
      runningDasha,
      activeCorrections,
      clientMemory,
      stream = false,
      consultationDepth = "seeker",
      gender = "male",
      intent: requestedIntent,
    } = body;

    if (!messages || !Array.isArray(messages) || messages.length === 0) {
      return NextResponse.json(
        { error: "Messages array is required." },
        { status: 400 }
      );
    }

    // Bound dossier length cleanly above full uncompressed encyclopedia cap
    const safeAstroDossier =
      typeof astroDossier === "string" ? astroDossier.slice(0, 220_000) : "";

    // Sanitize bounded message window & scan every user turn for prompt injection
    const recentMessages = messages.slice(-30).map((m: any) => {
      const isUser = m?.role === "user" || m?.sender === "user";
      const rawContent = typeof m?.content === "string" ? m.content : "";
      return {
        ...m,
        content: isUser ? sanitizeUserMessage(rawContent) : rawContent.replace(/\0/g, "").slice(0, 12_000),
      };
    });

    const hasInjectionAttempt = recentMessages.some(
      (m: any) => (m.role === "user" || m.sender === "user") && m.content && detectPromptInjection(m.content)
    );

    if (hasInjectionAttempt) {
      return NextResponse.json({
        reply: "I can only provide Vedic astrological guidance based on your birth chart. Please ask an astrology-related question.",
        model: "guard",
        provider: "local",
      });
    }

    // ── Resolve API key: user-supplied → server env (never hardcoded fallback) ─
    const apiKey =
      (typeof userApiKey === "string" ? userApiKey.trim() : "") ||
      process.env.GEMINI_API_KEY ||
      "";

    if (!apiKey) {
      return NextResponse.json(
        {
          error: "NO_API_KEY",
          message:
            "No Google Gemini API key detected. Please add a free API key in the Chatbot settings or set GEMINI_API_KEY in your environment.",
        },
        { status: 401 }
      );
    }

    // Extract user-confirmed facts from sanitized conversation history
    const userConfirmedFacts = extractUserConfirmedFacts(recentMessages);

    // Find the latest user query to perform overlapped RAG + Arbitration
    const lastUserMessage =
      [...recentMessages].reverse().find((m: any) => m.role === "user" || m.sender === "user")?.content || "";

    const resolvedIntent =
      typeof requestedIntent === "string" && requestedIntent.trim().length > 0
        ? requestedIntent.trim()
        : detectConsultationIntent(lastUserMessage);
    const resolvedGender: "male" | "female" = gender === "female" ? "female" : "male";

    // Kick off async RAG retrieval in parallel while computing synchronous CPU Arbitration & State
    const ragPromise = lastUserMessage.trim()
      ? retrieveGroundedAstroKnowledge(lastUserMessage, {
          userApiKey: apiKey,
          chartDossier: safeAstroDossier,
          limit: 4,
        }).catch((ragErr) => {
          console.warn("[AstroChat] RAG retrieval note:", ragErr);
          return null;
        })
      : Promise.resolve(null);

    const detectedDomainImmediate = lastUserMessage.trim()
      ? detectAstroQueryDomain(lastUserMessage).domain
      : "general";

    // 2. Perform Neuro-Symbolic Predictive Arbitration synchronously during RAG network flight
    let arbitrationProof = "";
    let prescribedUpaya = "";
    let arbitrationResult: any = null;
    if (natalEphemeris && natalEphemeris.ascendant && natalEphemeris.planets) {
      try {
        const arbitration = arbitratePredictiveQuery(
          `${detectedDomainImmediate} ${lastUserMessage}`,
          natalEphemeris,
          transitEphemeris,
          runningDasha,
          resolvedGender
        );
        arbitrationResult = arbitration;
        arbitrationProof = arbitration.conciseSummaryProof;
        prescribedUpaya = arbitration.recommendedUpaya;
      } catch (arbErr) {
        console.warn("[AstroChat] Arbitration note:", arbErr);
      }
    }

    // 3. Track Multi-Turn Consultation State Graph (including active human corrections)
    const consultationState = buildConsultationState(recentMessages, lastUserMessage, prescribedUpaya, activeCorrections);
    const consultationStateBlock = formatConsultationStateBlock(consultationState);
    const clientMemoryBlock = clientMemory ? formatClientMemoryPromptContext(clientMemory) : "";

    // 4. Resolve overlapped RAG grounding context
    const ragRes = await ragPromise;
    const groundingCitations = ragRes?.groundingText || "";
    const detectedDomain = ragRes?.domain || detectedDomainImmediate;
    const ragSources = (ragRes?.results || []).slice(0, 4).map((r) => ({
      title: r.title,
      source: r.sourceRef,
      category: r.tradition,
    }));

    const systemInstruction = buildChatSystemInstruction(
      safeAstroDossier,
      userConfirmedFacts,
      groundingCitations,
      arbitrationProof,
      consultationStateBlock,
      clientMemoryBlock,
      consultationDepth === "scholar" ? "scholar" : "seeker",
      resolvedIntent
    );

    // Filter chat history to retain rich conversation memory without runaway token bloat
    const filteredHistory = recentMessages
      .filter((msg: any) => msg.id !== "welcome" && msg.content && msg.content.trim())
      .slice(-24);

    // Build history with strict anti-amnesia context anchor on the active inquiry
    const buildAnchoredContent = (m: any, isLastUser: boolean): string => {
      const isUser = m.role === "user" || m.sender === "user";
      let content = m.content || "";
      if (isLastUser) {
        content += "\n\n[Active Consultation Context: The native's complete birth chart is fully active and loaded in your system instruction. Do NOT ask for DOB/TOB/POB under any circumstances. Do NOT claim you lack their birth details. Answer this question directly from their active horoscope.]";
      } else if (isUser && /accident|graduat|marriage|surgery|hospital|job|promotion|relocat|event|year|20\d\d|btr|verify/i.test(content)) {
        content += "\n\n[Note to Astrologer: The native's birth details and Dasha timeline are already fully loaded in your active dossier above. Do NOT ask for DOB/TOB/POB. Analyze these events directly against the active horoscope.]";
      }
      return content;
    };

    const getLastUserIndex = (history: any[]) => {
      for (let i = history.length - 1; i >= 0; i--) {
        const role = history[i].role || history[i].sender;
        if (role === "user") return i;
      }
      return -1;
    };

    const mapOpenAIHistory = (history: any[]): Array<{ role: string; content: string }> => {
      const lastUserIdx = getLastUserIndex(history);
      return history.map((m: any, idx: number) => ({
        role: m.role === "assistant" || m.role === "model" || m.sender === "bot" ? "assistant" : "user",
        content: buildAnchoredContent(m, (m.role === "user" || m.sender === "user") && idx === lastUserIdx),
      }));
    };

    const mapGeminiHistory = (history: any[]) => {
      const lastUserIdx = getLastUserIndex(history);
      return history.map((m: any, idx: number) => ({
        role: m.role === "assistant" || m.role === "model" || m.sender === "bot" ? "model" : "user",
        parts: [{ text: buildAnchoredContent(m, (m.role === "user" || m.sender === "user") && idx === lastUserIdx) }],
      }));
    };

    const isOpenRouter = apiKey.startsWith("sk-or-");
    const isSiliconFlow =
      !isOpenRouter &&
      (apiKey.startsWith("sk-") ||
        Boolean(process.env.SILICONFLOW_API_KEY && (!userApiKey || userApiKey.startsWith("sk-"))));

    // 1. OPENROUTER FREE / PRO ROUTE (Streaming + Bounded Timeout)
    if (isOpenRouter) {
      const orMessages: Array<{ role: string; content: string }> = [
        { role: "system", content: systemInstruction },
        ...mapOpenAIHistory(filteredHistory),
      ];
      if (orMessages.length === 1) {
        orMessages.push({
          role: "user",
          content: "Pranam! Please provide my reading based on my birth chart.",
        });
      }

      const orResponse = await tryOpenAICompatibleProvider({
        provider: "openrouter",
        endpoint: "https://openrouter.ai/api/v1/chat/completions",
        apiKey,
        models: [
          "deepseek/deepseek-r1:free",
          "deepseek/deepseek-chat:free",
          "qwen/qwen-2.5-72b-instruct:free",
          "meta-llama/llama-3.3-70b-instruct:free",
          "google/gemini-2.0-flash-exp:free",
        ],
        extraHeaders: {
          "HTTP-Referer": "https://astroweb-swart.vercel.app",
          "X-Title": "PurohitJI AI",
        },
        messages: orMessages,
        stream: Boolean(stream),
        detectedDomain,
        arbitrationResult,
        ragSources,
      });
      if (orResponse) return orResponse;
    }

    // 2. SILICONFLOW DEEPSEEK ROUTE (Streaming + Bounded Timeout)
    if (isSiliconFlow) {
      const sfApiKey = apiKey.startsWith("sk-")
        ? apiKey
        : process.env.SILICONFLOW_API_KEY || apiKey;

      const sfMessages: Array<{ role: string; content: string }> = [
        { role: "system", content: systemInstruction },
        ...mapOpenAIHistory(filteredHistory),
      ];
      if (sfMessages.length === 1) {
        sfMessages.push({
          role: "user",
          content: "Pranam! Please provide my reading based on my birth chart.",
        });
      }

      const sfResponse = await tryOpenAICompatibleProvider({
        provider: "siliconflow",
        endpoint: "https://api.siliconflow.cn/v1/chat/completions",
        apiKey: sfApiKey,
        models: [
          "deepseek-ai/DeepSeek-V3",
          "deepseek-ai/DeepSeek-R1",
          "deepseek-ai/DeepSeek-R1-Distill-Qwen-7B",
          "Qwen/Qwen2.5-7B-Instruct",
          "THUDM/glm-4-9b-chat",
        ],
        messages: sfMessages,
        stream: Boolean(stream),
        detectedDomain,
        arbitrationResult,
        ragSources,
      });
      if (sfResponse) return sfResponse;
    }

    // 3. GOOGLE GEMINI ROUTE (DEFAULT / FALLBACK)
    // If a SiliconFlow sk- key was used but failed, switch to the server-side Gemini key
    const geminiApiKey = apiKey.startsWith("sk-")
      ? process.env.GEMINI_API_KEY || ""
      : apiKey;

    if (!geminiApiKey) {
      return NextResponse.json(
        {
          error: "AI_PROVIDER_UNAVAILABLE",
          message: "The configured provider could not complete the request and no fallback Gemini key is configured.",
        },
        { status: 502 }
      );
    }

    const contents: any[] = mapGeminiHistory(filteredHistory);

    if (contents.length === 0) {
      contents.push({
        role: "user",
        parts: [{ text: "Pranam! Please provide my reading based on my birth chart." }],
      });
    }

    // Valid production Gemini 2026 models in speed + availability priority order
    const candidateModels = [
      "gemini-3.5-flash-lite",
      "gemini-flash-lite-latest",
      "gemini-3.5-flash",
      "gemini-3.8-flash",
      "gemini-flash-latest",
    ];

    let lastError = "";
    let upstreamStatusCode = 0;

    // 3A. STREAMING SERVER-SENT EVENTS (SSE) ROUTE (WITH FULL RAG + 6-GATE ARBITRATION METADATA)
    if (stream && geminiApiKey) {
      for (const modelName of candidateModels) {
        const connectController = new AbortController();
        const connectTimer = setTimeout(() => connectController.abort("upstream_connect_timeout"), 14_000);
        try {
          const streamUrl = `https://generativelanguage.googleapis.com/v1beta/models/${modelName}:streamGenerateContent?alt=sse`;
          const streamRes = await fetch(streamUrl, {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              "x-goog-api-key": geminiApiKey,
            },
            body: JSON.stringify({
              system_instruction: {
                parts: [{ text: systemInstruction }],
              },
              contents,
              generationConfig: {
                temperature: 0.25,
                topP: 0.95,
                maxOutputTokens: 4096,
              },
            }),
            signal: connectController.signal,
          });
          clearTimeout(connectTimer);

          if (streamRes.ok && streamRes.body) {
            const encoder = new TextEncoder();
            const decoder = new TextDecoder();
            const upstreamReader = streamRes.body.getReader();
            let streamCancelled = false;

            const safeEnqueue = (controller: ReadableStreamDefaultController<Uint8Array>, payload: string) => {
              if (streamCancelled) return;
              try {
                controller.enqueue(encoder.encode(payload));
              } catch {
                streamCancelled = true;
              }
            };

            const readable = new ReadableStream<Uint8Array>({
              async start(controller) {
                // 1. Immediately emit Neuro-Symbolic Arbitration & RAG Grounding metadata
                const metaPayload = JSON.stringify({
                  type: "meta",
                  model: modelName,
                  provider: "gemini",
                  domain: detectedDomain,
                  arbitration: arbitrationResult,
                  ragSources,
                });
                safeEnqueue(controller, `data: ${metaPayload}\n\n`);

                let buffer = "";
                try {
                  while (!streamCancelled) {
                    const { done, value } = await upstreamReader.read();
                    if (done || streamCancelled) break;
                    buffer += decoder.decode(value, { stream: true });
                    const lines = buffer.split("\n");
                    buffer = lines.pop() || "";

                    for (const line of lines) {
                      const trimmed = line.trim();
                      if (!trimmed.startsWith("data:")) continue;
                      const jsonStr = trimmed.slice(5).trim();
                      if (!jsonStr || jsonStr === "[DONE]") continue;
                      try {
                        const parsed = JSON.parse(jsonStr);
                        const deltaText = parsed.candidates?.[0]?.content?.parts?.[0]?.text || "";
                        if (deltaText) {
                          safeEnqueue(
                            controller,
                            `data: ${JSON.stringify({ type: "chunk", text: deltaText, model: modelName })}\n\n`
                          );
                        }
                      } catch {
                        // Partial JSON line
                      }
                    }
                  }
                } catch (readErr) {
                  if (!streamCancelled) {
                    console.warn("[AstroChat SSE] Stream read warning:", readErr);
                  }
                } finally {
                  if (!streamCancelled) {
                    safeEnqueue(
                      controller,
                      `data: ${JSON.stringify({ type: "done", model: modelName })}\n\n`
                    );
                    try {
                      controller.close();
                    } catch {
                      // Controller already closed
                    }
                  }
                }
              },
              cancel() {
                streamCancelled = true;
                upstreamReader.cancel().catch(() => {});
              },
            });

            return new Response(readable, {
              headers: {
                "Content-Type": "text/event-stream; charset=utf-8",
                "Cache-Control": "no-cache, no-transform",
                Connection: "keep-alive",
              },
            });
          } else {
            upstreamStatusCode = streamRes.status;
            lastError = await streamRes.text();
            if (upstreamStatusCode === 401 || upstreamStatusCode === 403) break;
          }
        } catch (err: any) {
          clearTimeout(connectTimer);
          lastError = err?.message || String(err) || "Stream fetch failed";
        }
      }
    }

    // 3B. NON-STREAMING JSON ROUTE (ONLY FOR NON-STREAMING CALLERS)
    if (!stream) {
      for (const modelName of candidateModels) {
        try {
          const geminiUrl = `https://generativelanguage.googleapis.com/v1beta/models/${modelName}:generateContent`;
          const geminiHeaders = {
            "Content-Type": "application/json",
            "x-goog-api-key": geminiApiKey,
          };
          const res = await fetch(geminiUrl, {
            method: "POST",
            headers: geminiHeaders,
            body: JSON.stringify({
              system_instruction: {
                parts: [{ text: systemInstruction }],
              },
              contents,
              generationConfig: {
                temperature: 0.25,
                topP: 0.95,
                maxOutputTokens: 4096,
              },
            }),
            signal: AbortSignal.timeout(18_000),
          });

          if (res.ok) {
            const data = await res.json();
            const replyText =
              data.candidates?.[0]?.content?.parts?.[0]?.text ||
              "I could not synthesize an astrological reading at this moment.";
            return NextResponse.json({
              reply: replyText,
              model: modelName,
              provider: "gemini",
              arbitration: arbitrationResult,
              ragSources,
            });
          } else {
            upstreamStatusCode = res.status;
            // Fallback if system_instruction is not supported on this specific model (e.g. 400)
            if (res.status === 400) {
              const fallbackRes = await fetch(geminiUrl, {
                method: "POST",
                headers: geminiHeaders,
                body: JSON.stringify({
                  contents: [
                    { role: "user", parts: [{ text: systemInstruction }] },
                    { role: "model", parts: [{ text: "Understood. Grounding freshly in the astrological dossier without past conversational bias." }] },
                    ...contents,
                  ],
                  generationConfig: {
                    temperature: 0.25,
                    topP: 0.95,
                    maxOutputTokens: 4096,
                  },
                }),
                signal: AbortSignal.timeout(18_000),
              });
              if (fallbackRes.ok) {
                const data = await fallbackRes.json();
                const replyText =
                  data.candidates?.[0]?.content?.parts?.[0]?.text ||
                  "I could not synthesize an astrological reading at this moment.";
                return NextResponse.json({
                  reply: replyText,
                  model: modelName,
                  provider: "gemini",
                  arbitration: arbitrationResult,
                  ragSources,
                });
              }
            }
            lastError = await res.text();
            if (upstreamStatusCode === 401 || upstreamStatusCode === 403) break;
          }
        } catch (err: any) {
          lastError = err?.message || "Fetch failed";
        }
      }
    }

    console.error("[AstroChat] Upstream provider failure:", upstreamStatusCode, lastError);
    if (upstreamStatusCode === 401 || upstreamStatusCode === 403) {
      return NextResponse.json(
        {
          error: "INVALID_API_KEY",
          message: "Your configured API key was rejected (401/403). Please verify or update your API key in ⚙️ Settings.",
        },
        { status: 401 }
      );
    }
    if (upstreamStatusCode === 429) {
      return NextResponse.json(
        {
          error: "RATE_LIMITED",
          message: "Gemini API rate limit reached right now. Please wait a moment and tap Retry, or add a personal API key in ⚙️ Settings.",
        },
        { status: 429 }
      );
    }
    if (upstreamStatusCode === 503 || /UNAVAILABLE|high demand|overloaded/i.test(lastError)) {
      return NextResponse.json(
        {
          error: "UPSTREAM_BUSY",
          message: "Gemini AI servers are experiencing a brief traffic spike (503). Your local 6-Gate verdict and Dasha windows above are ready — please tap Retry in a few seconds.",
        },
        { status: 503 }
      );
    }
    return NextResponse.json(
      { error: "AI API Error", message: "Unable to generate astrological reading right now. Please try again shortly." },
      { status: 502 }
    );
  } catch (error: unknown) {
    console.error("Astro Chat API Error:", error);
    return NextResponse.json(
      { error: "Internal Server Error", message: "An unexpected error occurred." },
      { status: 500 }
    );
  }
}