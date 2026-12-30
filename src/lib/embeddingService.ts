/**
 * Resolves the Gemini API key from the custom user key or environment variables.
 * Server-side only: never use NEXT_PUBLIC_ vars here (they leak into client bundles).
 */
export function resolveGeminiApiKey(customApiKey?: string): string {
  if (customApiKey && customApiKey.trim().length > 0) {
    return customApiKey.trim();
  }
  return process.env.GEMINI_API_KEY || "";
}

/**
 * Normalizes a vector to unit length (L2 norm = 1.0)
 */
export function normalizeVector(vec: number[]): number[] {
  let sumSq = 0;
  for (let i = 0; i < vec.length; i++) {
    sumSq += vec[i] * vec[i];
  }
  const norm = Math.sqrt(sumSq);
  if (norm === 0) return vec;
  return vec.map((v) => v / norm);
}

/**
 * Computes cosine similarity between two vectors.
 */
export function calculateCosineSimilarity(a: number[], b: number[]): number {
  if (!a || !b || a.length !== b.length || a.length === 0) return 0;
  let dot = 0;
  let normA = 0;
  let normB = 0;
  for (let i = 0; i < a.length; i++) {
    dot += a[i] * b[i];
    normA += a[i] * a[i];
    normB += b[i] * b[i];
  }
  const denom = Math.sqrt(normA) * Math.sqrt(normB);
  return denom > 0 ? dot / denom : 0;
}

/**
 * Generates a deterministic pseudo-semantic vector for fallback/offline testing.
 */
export function generateDeterministicFallbackVector(text: string, dim: number = 768): number[] {
  const vec = new Array(dim).fill(0);
  const words = text.toLowerCase().split(/\s+/);
  for (let w = 0; w < words.length; w++) {
    const word = words[w];
    let hash = 0;
    for (let c = 0; c < word.length; c++) {
      hash = (hash << 5) - hash + word.charCodeAt(c);
      hash |= 0;
    }
    const slot = Math.abs(hash) % dim;
    vec[slot] += 1.0;
    const secondarySlot = Math.abs(hash * 31) % dim;
    vec[secondarySlot] += 0.5;
  }
  return normalizeVector(vec);
}

const EMBEDDING_CACHE_MAX = 256;
const EMBEDDING_CACHE_TTL_MS = 10 * 60 * 1000;
const embeddingCache = new Map<string, { vec: number[]; cachedAt: number }>();

/**
 * Generates a 768-dimensional embedding for text using Google Gemini's embedding API.
 * Includes bounded LRU cache + fast 900ms timeout so slow embeddings never stall TTFT.
 * Falls back to deterministic pseudo-vector if API call fails or key is missing.
 */
export async function generateEmbedding(text: string, customApiKey?: string): Promise<number[]> {
  const apiKey = resolveGeminiApiKey(customApiKey);
  const normalizedKey = `${apiKey ? "live" : "offline"}::${text.trim().toLowerCase().slice(0, 600)}`;
  const now = Date.now();

  const cached = embeddingCache.get(normalizedKey);
  if (cached && now - cached.cachedAt < EMBEDDING_CACHE_TTL_MS) {
    // Refresh LRU order
    embeddingCache.delete(normalizedKey);
    embeddingCache.set(normalizedKey, cached);
    return cached.vec;
  }

  if (!apiKey) {
    const fallback = generateDeterministicFallbackVector(text, 768);
    if (embeddingCache.size >= EMBEDDING_CACHE_MAX) {
      const oldest = embeddingCache.keys().next().value;
      if (oldest) embeddingCache.delete(oldest);
    }
    embeddingCache.set(normalizedKey, { vec: fallback, cachedAt: now });
    return fallback;
  }

  const candidateModels = ["models/gemini-embedding-001"];

  for (const model of candidateModels) {
    try {
      const url = `https://generativelanguage.googleapis.com/v1beta/${model}:embedContent`;
      const res = await fetch(url, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-goog-api-key": apiKey,
        },
        body: JSON.stringify({
          content: { parts: [{ text }] },
          outputDimensionality: 768,
        }),
        signal: AbortSignal.timeout(900),
      });

      if (res.ok) {
        const data = await res.json();
        const values: number[] | undefined = data.embedding?.values;
        if (values && Array.isArray(values) && values.length === 768) {
          const normalized = normalizeVector(values);
          if (embeddingCache.size >= EMBEDDING_CACHE_MAX) {
            const oldest = embeddingCache.keys().next().value;
            if (oldest) embeddingCache.delete(oldest);
          }
          embeddingCache.set(normalizedKey, { vec: normalized, cachedAt: now });
          return normalized;
        }
      }
    } catch {
      // try next candidate model or fallback
    }
  }

  // Graceful fallback to deterministic vector (do not poison live cache on transient failure)
  return generateDeterministicFallbackVector(text, 768);
}
