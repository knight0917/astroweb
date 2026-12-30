import { ASTRO_KNOWLEDGE_CORPUS } from "../data/astroKnowledgeCorpus";
import { generateEmbedding } from "./embeddingService";
import { searchNeonSimilarRules, searchInMemorySimilarRules, VectorSearchResult } from "./vectorDb";

/**
 * Strips personal author or contemporary instructor names adhering strictly
 * to the Zero-Name Frontend Rule.
 */
export function sanitizeZeroNames(text: string): string {
  return text
    .replace(/\bDeepanshu\s+Giri\b/gi, "Vedic Traditional Master")
    .replace(/\bDeepanshu\b/gi, "Vedic Master")
    .replace(/\bNavneet\s+Chitkara\b/gi, "Vedic BTR Master")
    .replace(/\bK\.?\s*N\.?\s*Rao\b/gi, "Senior Traditional Master")
    .replace(/\bB\.?\s*V\.?\s*Raman\b/gi, "Classical Modern Master")
    .replace(/\bC\.?\s*S\.?\s*Patel\b/gi, "Ashtakavarga Master")
    .replace(/\bDr\.?\s*Samir\s+Tripathi\b/gi, "Panchanga Research Master")
    .replace(/\bMedhaj\s+Astro\b/gi, "Classical Astro Suite")
    .replace(/\bLunar\s+Astro\b/gi, "Astro-Phonetics Suite");
}

export type AstroQueryDomain =
  | "marriage"
  | "career"
  | "health"
  | "wealth"
  | "spirituality"
  | "btr"
  | "name_energy"
  | "progeny"
  | "vastu"
  | "ashtakavarga"
  | "dasha"
  | "muhurta"
  | "education"
  | "general";

export interface AstrologicalEntityContext {
  domain: AstroQueryDomain;
  targetHouses: number[];
  targetPlanets: string[];
  expandedQuery: string;
}

/**
 * Detects the astrological domain and maps classical significators (Bhavas and Grahas).
 */
export function detectAstroQueryDomain(query: string): {
  domain: AstroQueryDomain;
  targetHouses: number[];
  targetPlanets: string[];
} {
  const q = query.toLowerCase();

  if (/\b(marri\w*|spouse\w*|husband\w*|wife\w*|wedding\w*|partner\w*|love\w*|divorce\w*|cheat\w*|matchmaking|guna\w*|seventh|7th)\b/i.test(q)) {
    return {
      domain: "marriage",
      targetHouses: [7, 2, 8, 12, 1],
      targetPlanets: ["Venus", "Jupiter", "Mars"],
    };
  }

  if (/\b(career\w*|job\w*|promot\w*|profession\w*|business\w*|work\w*|boss\w*|interview\w*|income stream|office\w*|tenth|10th|d10)\b/i.test(q)) {
    return {
      domain: "career",
      targetHouses: [10, 6, 1, 2, 11],
      targetPlanets: ["Sun", "Saturn", "Mercury", "Mars"],
    };
  }

  if (/\b(wealth\w*|money|financ\w*|rich\w*|debt\w*|loan\w*|asset\w*|saving\w*|invest\w*|property|indu lagna|dhana|second|2nd|eleventh|11th)\b/i.test(q)) {
    return {
      domain: "wealth",
      targetHouses: [2, 11, 9, 5],
      targetPlanets: ["Jupiter", "Venus", "Mercury"],
    };
  }

  if (/\b(health\w*|diet\w*|disease\w*|food\w*|fasting|surgery|illness\w*|pain\w*|body|hospital\w*|rohini|calorie\w*|first|1st|sixth|6th|eighth|8th)\b/i.test(q)) {
    return {
      domain: "health",
      targetHouses: [1, 6, 8, 12, 2],
      targetPlanets: ["Sun", "Moon", "Saturn", "Mars"],
    };
  }

  if (/\b(spirit\w*|moksha|guru\w*|puja\w*|deity|mantra\w*|meditat\w*|temple\w*|ishta|karakamsha|atmakaraka|ninth|9th|twelfth|12th)\b/i.test(q)) {
    return {
      domain: "spirituality",
      targetHouses: [9, 12, 5, 8],
      targetPlanets: ["Jupiter", "Ketu", "Sun"],
    };
  }

  if (/\b(btr|rectif\w*|birth time|exact minute|breath|cord|pranapada|chitkara|umbilical)\b/i.test(q)) {
    return {
      domain: "btr",
      targetHouses: [1],
      targetPlanets: ["Moon", "Venus", "Ketu", "Rahu"],
    };
  }

  if (/\b(progen\w*|child\w*|kid\w*|son|daughter|bab(y|ies)|pregnan\w*|conceiv\w*|fertilit\w*|santana|saptamsha|d7|beeja|kshetra)\b/i.test(q)) {
    return {
      domain: "progeny",
      targetHouses: [5, 9, 11, 2],
      targetPlanets: ["Jupiter", "Moon", "Sun", "Venus", "Mars"],
    };
  }

  if (/\b(vastu|vaastu|plot|land purchase|main door|ishanya|agneya|nairutya|brahmasthana|kitchen|bedroom|sleeping direction)\b/i.test(q)) {
    return {
      domain: "vastu",
      targetHouses: [4, 2, 11],
      targetPlanets: ["Mars", "Jupiter", "Venus"],
    };
  }

  if (/\b(ashtakavarga|ashtakvarga|bindu\w*|\bsav\b|\bbav\b|kakshya|prastara|shodhya pinda)\b/i.test(q)) {
    return {
      domain: "ashtakavarga",
      targetHouses: [1, 8, 10, 11],
      targetPlanets: ["Saturn", "Jupiter", "Moon", "Sun"],
    };
  }

  if (/\b(panchang\w*|tithi|muhurta|rahu kalam|abhijit|hora|choghadiya|tarabala|chandrabala|prasna|horary)\b/i.test(q)) {
    return {
      domain: "muhurta",
      targetHouses: [1, 10, 11],
      targetPlanets: ["Moon", "Jupiter", "Mercury", "Sun"],
    };
  }

  if (/\b(education|degree|exam|college|university|schooling|d24|siddhamsa|vidhya|study abroad)\b/i.test(q)) {
    return {
      domain: "education",
      targetHouses: [4, 5, 9, 2],
      targetPlanets: ["Mercury", "Jupiter", "Moon"],
    };
  }

  if (/\b(dasha|mahadasha|antardasha|pratyantardasha|sookshma|prana|deha|yogini dasha|chara dasha|sade sati|dhaiya|gochar|transit\w*)\b/i.test(q)) {
    return {
      domain: "dasha",
      targetHouses: [1, 5, 9, 10, 7],
      targetPlanets: ["Saturn", "Jupiter", "Rahu", "Ketu", "Moon"],
    };
  }

  if (/\b(name\w*|pronoun\w*|vibrat\w*|phonetic\w*|calling name|spelling\w*|svara)\b/i.test(q)) {
    return {
      domain: "name_energy",
      targetHouses: [1, 2],
      targetPlanets: ["Mercury", "Jupiter", "Venus", "Sun"],
    };
  }

  return {
    domain: "general",
    targetHouses: [1, 5, 9, 10],
    targetPlanets: ["Jupiter", "Sun", "Saturn"],
  };
}

/**
 * Astrological HyDE (Hypothetical Chart-Query Entity Expansion)
 * Expands user query with exact active horoscope placements (Lagna, all relevant houses 1-12, dasha, KL, and BC shifts)
 * to anchor vector search into the native's specific planetary combinations.
 */
export function expandQueryWithChartEntities(
  query: string,
  chartDossierOrContext?: string | Record<string, any>
): AstrologicalEntityContext {
  const { domain, targetHouses, targetPlanets } = detectAstroQueryDomain(query);

  const chartHighlights: string[] = [];

  if (typeof chartDossierOrContext === "string" && chartDossierOrContext.length > 0) {
    const text = chartDossierOrContext;

    // 1. Extract Lagna Sign (markdown-bold tolerant)
    const lagnaMatch =
      text.match(/\**Ascendant\s*\([^)]*\)\**\s*:\**\s*([A-Za-z]+)/i) ||
      text.match(/\**Lagna\**\s*:\**\s*([A-Za-z]+)/i);
    if (lagnaMatch) {
      chartHighlights.push(`Natal Lagna: ${lagnaMatch[1]}`);
    }

    // 2. Extract Active Vimshottari Dasha
    const dashaMatch =
      text.match(/\**Active\s*Vimshottari\s*Dasha\**\s*:\**\s*([A-Za-z0-9\s/–-]+)/i) ||
      text.match(/\**Active\s*Mahadasha[^:\n]*\**\s*:\**\s*([^\n[]+)/i) ||
      text.match(/\**Current\s*(?:Running\s*)?Dasha\**\s*:\**\s*([A-Za-z0-9\s/–-]+)/i);
    if (dashaMatch) {
      chartHighlights.push(`Active Dasha: ${dashaMatch[1].replace(/\*/g, "").trim()}`);
    }

    // 3. Extract ALL target houses (1..12) matched for this query domain
    for (const hNum of targetHouses.slice(0, 4)) {
      const hRegex = new RegExp(`\\**House\\s*${hNum}\\s*\\([^)]+\\)\\**\\s*:\\**\\s*(?:Occupants:\\s*)?([^\\n]+)`, "i");
      const hMatch = text.match(hRegex);
      if (hMatch) {
        const cleanVal = hMatch[1].replace(/\*/g, "").replace(/\s+/g, " ").trim().slice(0, 120);
        chartHighlights.push(`House ${hNum}: ${cleanVal}`);
      }
    }

    // 4. Extract Karakamsha (KL) and Bhava Chalit Shifts if present
    const klMatch = text.match(/\**Karakamsha\s*\(KL[^)]*\)\**\s*:\**\s*([^\n]+)/i);
    if (klMatch) {
      chartHighlights.push(`KL: ${klMatch[1].replace(/\*/g, "").trim().slice(0, 90)}`);
    }
    const bcMatch = text.match(/\**Shifted\s*Planets[^:\n]*\**\s*:\**\s*([^\n]+)/i);
    if (bcMatch && !/^None/i.test(bcMatch[1].trim())) {
      chartHighlights.push(`Chalit Shifts: ${bcMatch[1].replace(/\*/g, "").trim().slice(0, 120)}`);
    }
  }

  const contextStr = chartHighlights.length > 0 ? ` Chart Context: ${chartHighlights.join(" | ")}.` : "";
  const expandedQuery = `${query}.${contextStr} Domain: ${domain}. Target Houses: [${targetHouses.join(", ")}]. Target Grahas: [${targetPlanets.join(", ")}].`;

  return {
    domain,
    targetHouses,
    targetPlanets,
    expandedQuery,
  };
}

export interface GroundedRetrievalResponse {
  query: string;
  expandedQuery: string;
  domain: AstroQueryDomain;
  results: VectorSearchResult[];
  groundingText: string;
}

/**
 * Retrieves the most relevant canonical astrological rules from Neon pgvector
 * using Astrological HyDE query expansion with in-memory fallback.
 */
export async function retrieveGroundedAstroKnowledge(
  query: string,
  options: {
    limit?: number;
    userApiKey?: string;
    chartDossier?: string;
    topic?: string;
  } = {}
): Promise<GroundedRetrievalResponse> {
  const limit = options.limit || 4;

  // 1. Apply Astrological HyDE entity expansion
  const { domain, targetHouses, targetPlanets, expandedQuery } = expandQueryWithChartEntities(
    query,
    options.chartDossier
  );

  const searchTopic = options.topic || domain;

  let queryEmbedding: number[] = [];
  try {
    queryEmbedding = await generateEmbedding(expandedQuery, options.userApiKey);
  } catch (err) {
    console.warn("[RAG] Failed to generate embedding for expanded query:", err);
  }

  let results: VectorSearchResult[] = [];

  // 2. Try Neon pgvector first if embedding is valid
  if (queryEmbedding.length === 768) {
    try {
      results = await searchNeonSimilarRules(queryEmbedding, {
        limit,
        topic: searchTopic,
      });
    } catch (err) {
      console.warn("[RAG] Neon search failed, falling back to in-memory:", err);
    }
  }

  // 3. Fallback to in-memory corpus with hybrid lexical + condition boosting
  if (results.length === 0) {
    results = searchInMemorySimilarRules(queryEmbedding, ASTRO_KNOWLEDGE_CORPUS, {
      limit,
      topic: searchTopic,
      houses: targetHouses,
      planets: targetPlanets,
      queryText: query,
    });
  }

  // 4. Format into a structured grounding context for LLM instruction
  if (results.length === 0) {
    return {
      query,
      expandedQuery,
      domain,
      results: [],
      groundingText: "",
    };
  }

  const lines: string[] = [
    `### SHASTRIC & PREDICTIVE GROUNDING CITATIONS (VERIFIED KNOWLEDGE BASE - DOMAIN: ${domain.toUpperCase()})`,
    "The following canonical astrological principles have been retrieved specifically for this query and active horoscope placements. You MUST ground your analysis in these verified rules:",
  ];

  for (let i = 0; i < results.length; i++) {
    const r = results[i];
    const cleanTitle = sanitizeZeroNames(r.title);
    const cleanSource = sanitizeZeroNames(r.sourceRef);
    const cleanContent = sanitizeZeroNames(r.chunkContent);
    lines.push(
      `${i + 1}. **${cleanTitle}** [Tradition: ${r.tradition} | Source: ${cleanSource} | Relevance: ${(r.similarity * 100).toFixed(0)}%]`,
      `   *Principle:* ${cleanContent}`
    );
  }

  // 5. Query verified active learning precedent corrections if available
  if (queryEmbedding.length === 768) {
    try {
      const { getVerifiedPrecedentCorrections } = await import("./feedbackDb");
      const precedents = await getVerifiedPrecedentCorrections(queryEmbedding, domain, 2);
      if (precedents && precedents.length > 0) {
        lines.push(
          "",
          "### HISTORICAL SHASTRIC CORRECTION PRECEDENTS (VERIFIED ACTIVE LEARNING):",
          "The following verified corrections were logged from expert/native consultations. Strictly adhere to these corrections and do not repeat disputed claims:"
        );
        for (let p = 0; p < precedents.length; p++) {
          const prec = precedents[p];
          lines.push(
            `* [Precedent #${p + 1}] Category: ${prec.correctionCategory || "general"} (Relevance: ${(prec.similarity * 100).toFixed(0)}%)`,
            `  - Disputed Context: "${sanitizeZeroNames(prec.userQuery)}"`,
            `  - Authoritative Correction: "${sanitizeZeroNames(prec.userCorrection || "")}"`
          );
        }
      }
    } catch (precErr) {
      // Non-fatal precedent retrieval
    }
  }

  lines.push(
    "Grounding Instruction: Cite the above principles when synthesizing your answer. If an inquiry asks about a factor not supported by the chart or these rules, state clearly what classical shastras prescribe without inventing ungrounded claims."
  );

  return {
    query,
    expandedQuery,
    domain,
    results,
    groundingText: lines.join("\n"),
  };
}
