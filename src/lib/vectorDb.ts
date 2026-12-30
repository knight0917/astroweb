import { sql } from "./neon";
import { generateDeterministicFallbackVector } from "./embeddingService";

const fallbackChunkVectorCache = new Map<string, number[]>();

export type AstroKnowledgeTopic =
  | "marriage"
  | "career"
  | "health"
  | "wealth"
  | "spirituality"
  | "longevity"
  | "btr"
  | "name_energy"
  | "progeny"
  | "ashtakavarga"
  | "dasha"
  | "transits"
  | "muhurta"
  | "vastu"
  | "remedies"
  | "education"
  | "general";

export interface AstroKnowledgeChunk {
  id: string;
  tradition: "Parashari" | "Jaimini" | "Nadi" | "Divisional" | "Panchanga" | "Remedial" | "Synthesis" | "Modern" | "Tajika" | "Vastu";
  sourceRef: string;
  topic: AstroKnowledgeTopic;
  subTopic?: string;
  title: string;
  chunkContent: string;
  conditions: {
    houses?: number[];
    planets?: string[];
    signs?: number[];
    vargas?: string[];
    dashas?: string[];
    keywords?: string[];
  };
  embedding?: number[];
}

export interface VectorSearchResult extends AstroKnowledgeChunk {
  similarity: number;
}

let isDbInitialized = false;

/**
 * Initializes the Neon pgvector extension, table, and HNSW index.
 * Idempotent: safe to run multiple times.
 */
export async function initVectorDb(): Promise<boolean> {
  if (isDbInitialized) return true;
  if (!sql) {
    console.warn("[VectorDB] No SQL client available. Operating in in-memory mode.");
    return false;
  }

  try {
    // 1. Enable pgvector extension
    await (sql as any).query(`CREATE EXTENSION IF NOT EXISTS vector;`);

    // 2. Create knowledge chunks table
    await (sql as any).query(`
      CREATE TABLE IF NOT EXISTS astro_knowledge_chunks (
        id TEXT PRIMARY KEY,
        tradition TEXT NOT NULL,
        source_ref TEXT NOT NULL,
        topic TEXT NOT NULL,
        sub_topic TEXT,
        title TEXT NOT NULL,
        chunk_content TEXT NOT NULL,
        conditions JSONB NOT NULL DEFAULT '{}'::jsonb,
        embedding vector(768) NOT NULL,
        created_at TIMESTAMPTZ DEFAULT NOW(),
        updated_at TIMESTAMPTZ DEFAULT NOW()
      );
    `);

    // 3. Create HNSW index for ultra-fast cosine similarity
    await (sql as any).query(`
      CREATE INDEX IF NOT EXISTS astro_knowledge_embedding_hnsw_idx 
      ON astro_knowledge_chunks 
      USING hnsw (embedding vector_cosine_ops)
      WITH (m = 16, ef_construction = 64);
    `);

    // 4. Create topic index for fast pre-filtering
    await (sql as any).query(`
      CREATE INDEX IF NOT EXISTS idx_astro_knowledge_topic 
      ON astro_knowledge_chunks (topic);
    `);

    isDbInitialized = true;
    return true;
  } catch (err) {
    console.warn("[VectorDB] Initialization note:", err);
    return false;
  }
}

/**
 * Upserts knowledge chunks into Neon pgvector table with idempotency.
 */
export async function upsertKnowledgeChunks(chunks: AstroKnowledgeChunk[]): Promise<number> {
  if (!sql || chunks.length === 0) return 0;
  await initVectorDb();

  let upsertedCount = 0;
  for (const chunk of chunks) {
    if (!chunk.embedding || chunk.embedding.length !== 768) continue;
    try {
      const vectorStr = `[${chunk.embedding.join(",")}]`;
      const conditionsJson = JSON.stringify(chunk.conditions || {});

      await (sql as any).query(
        `INSERT INTO astro_knowledge_chunks (
          id, tradition, source_ref, topic, sub_topic, title, chunk_content, conditions, embedding, updated_at
        ) VALUES (
          $1, $2, $3, $4, $5, $6, $7, $8::jsonb, $9::vector, NOW()
        )
        ON CONFLICT (id) DO UPDATE SET
          tradition = EXCLUDED.tradition,
          source_ref = EXCLUDED.source_ref,
          topic = EXCLUDED.topic,
          sub_topic = EXCLUDED.sub_topic,
          title = EXCLUDED.title,
          chunk_content = EXCLUDED.chunk_content,
          conditions = EXCLUDED.conditions,
          embedding = EXCLUDED.embedding,
          updated_at = NOW();`,
        [
          chunk.id,
          chunk.tradition,
          chunk.sourceRef,
          chunk.topic,
          chunk.subTopic || null,
          chunk.title,
          chunk.chunkContent,
          conditionsJson,
          vectorStr,
        ]
      );
      upsertedCount++;
    } catch (err) {
      console.error(`[VectorDB] Failed to upsert chunk ${chunk.id}:`, err);
    }
  }

  return upsertedCount;
}

/**
 * Queries Neon pgvector for similar astrological rules using cosine distance.
 */
export async function searchNeonSimilarRules(
  queryEmbedding: number[],
  options: {
    limit?: number;
    topic?: string;
    minSimilarity?: number;
  } = {}
): Promise<VectorSearchResult[]> {
  if (!sql || queryEmbedding.length !== 768) return [];
  const limit = options.limit || 5;
  const vectorStr = `[${queryEmbedding.join(",")}]`;

  try {
    let rows: any[] = [];
    if (options.topic && options.topic !== "general") {
      rows = await (sql as any).query(
        `SELECT 
          id, tradition, source_ref, topic, sub_topic, title, chunk_content, conditions,
          1 - (embedding <=> $1::vector) AS similarity
        FROM astro_knowledge_chunks
        WHERE topic = $2
        ORDER BY embedding <=> $1::vector
        LIMIT $3;`,
        [vectorStr, options.topic, limit]
      );
    } else {
      rows = await (sql as any).query(
        `SELECT 
          id, tradition, source_ref, topic, sub_topic, title, chunk_content, conditions,
          1 - (embedding <=> $1::vector) AS similarity
        FROM astro_knowledge_chunks
        ORDER BY embedding <=> $1::vector
        LIMIT $2;`,
        [vectorStr, limit]
      );
    }

    const minSim = typeof options.minSimilarity === "number" ? options.minSimilarity : -1;

    return rows
      .map((r: any) => ({
        id: r.id,
        tradition: r.tradition,
        sourceRef: r.source_ref,
        topic: r.topic,
        subTopic: r.sub_topic || undefined,
        title: r.title,
        chunkContent: r.chunk_content,
        conditions: typeof r.conditions === "string" ? JSON.parse(r.conditions) : r.conditions,
        similarity: Number(r.similarity) || 0,
      }))
      .filter((r: VectorSearchResult) => r.similarity >= minSim);
  } catch (err) {
    console.warn("[VectorDB] Neon similarity query failed, defaulting to in-memory:", err);
    return [];
  }
}

const RELATED_TOPIC_MAP: Record<string, string[]> = {
  career: ["wealth", "dasha", "transits", "ashtakavarga"],
  wealth: ["career", "ashtakavarga", "vastu"],
  marriage: ["progeny", "dasha", "transits", "general"],
  progeny: ["marriage", "remedies", "education"],
  health: ["remedies", "transits", "ashtakavarga"],
  remedies: ["health", "spirituality", "vastu", "ashtakavarga"],
  spirituality: ["remedies", "dasha"],
  dasha: ["transits", "ashtakavarga", "career", "marriage"],
  transits: ["dasha", "ashtakavarga"],
  ashtakavarga: ["dasha", "transits", "career", "vastu", "muhurta"],
  vastu: ["wealth", "remedies", "ashtakavarga"],
  muhurta: ["transits", "ashtakavarga"],
  education: ["career", "progeny"],
};

const QUERY_SYNONYM_MAP: Record<string, string[]> = {
  spouse: ["marriage", "partner", "7th", "d9", "navamsha", "darakaraka", "upapada"],
  marriage: ["vivah", "spouse", "7th", "d9", "navamsha", "upapada", "manglik"],
  job: ["career", "service", "6th", "10th", "d10", "promotion"],
  business: ["career", "trade", "7th", "10th", "3rd", "amatyakaraka"],
  promotion: ["career", "10th", "d10", "double transit", "dasha"],
  trading: ["speculation", "stock", "5th", "8th", "11th", "mercury", "rahu"],
  child: ["progeny", "santana", "d7", "saptamsha", "5th", "beeja", "kshetra"],
  children: ["progeny", "santana", "d7", "saptamsha", "5th", "manduka"],
  vastu: ["direction", "plot", "entrance", "kitchen", "bedroom", "ishanya", "lagna bav"],
  plot: ["vastu", "land", "direction", "d4", "lagna bav"],
  dasha: ["mahadasha", "antardasha", "pratyantardasha", "yogini", "chara", "vimshottari"],
  sade: ["saturn", "shani", "sade sati", "dhaiya", "moon bav"],
  remedy: ["upaya", "mantra", "gemstone", "donation", "40 day", "ratna"],
  chalit: ["bhava chalit", "sripati", "sandhi", "house shift"],
  karakamsha: ["atmakaraka", "swamsha", "kl", "ishta devata"],
};

function expandQueryTokensWithSynonyms(queryText: string): Set<string> {
  const tokens = new Set<string>();
  const words = queryText
    .toLowerCase()
    .replace(/[^a-z0-9\s/-]/g, " ")
    .split(/\s+/)
    .filter((w) => w.length >= 2);
  for (const w of words) {
    tokens.add(w);
    const syns = QUERY_SYNONYM_MAP[w];
    if (syns) {
      for (const s of syns) {
        s.split(/\s+/).forEach((part) => tokens.add(part));
      }
    }
  }
  return tokens;
}

/**
 * In-memory hybrid similarity + BM25-style keyword/condition search over an array of chunks.
 * Guarantees zero latency and accurate offline / non-Gemini fallback retrieval.
 */
export function searchInMemorySimilarRules(
  queryEmbedding: number[],
  corpus: AstroKnowledgeChunk[],
  options: {
    limit?: number;
    topic?: string;
    houses?: number[];
    planets?: string[];
    queryText?: string;
  } = {}
): VectorSearchResult[] {
  const limit = options.limit || 5;
  const results: VectorSearchResult[] = [];
  const targetDim = queryEmbedding.length > 0 ? queryEmbedding.length : 768;
  const queryTokens = options.queryText ? expandQueryTokensWithSynonyms(options.queryText) : null;
  const queryLower = options.queryText?.toLowerCase() || "";
  const allowedRelated = options.topic ? RELATED_TOPIC_MAP[options.topic] || [] : [];

  for (const chunk of corpus) {
    // Allow matching topic, "general", or closely related domain topics
    if (
      options.topic &&
      options.topic !== "general" &&
      chunk.topic !== options.topic &&
      chunk.topic !== "general" &&
      !allowedRelated.includes(chunk.topic)
    ) {
      continue;
    }

    let chunkVec = chunk.embedding;
    if ((!chunkVec || chunkVec.length !== targetDim) && queryEmbedding.length === targetDim) {
      const cacheKey = `${chunk.id}:${targetDim}`;
      chunkVec = fallbackChunkVectorCache.get(cacheKey);
      if (!chunkVec) {
        const seedText = `${chunk.title} ${chunk.chunkContent} ${(chunk.conditions?.keywords || []).join(" ")}`;
        chunkVec = generateDeterministicFallbackVector(seedText, targetDim);
        fallbackChunkVectorCache.set(cacheKey, chunkVec);
      }
    }

    let score = 0;
    if (chunkVec && chunkVec.length === queryEmbedding.length && queryEmbedding.length > 0) {
      let dot = 0;
      let normA = 0;
      let normB = 0;
      for (let i = 0; i < queryEmbedding.length; i++) {
        dot += queryEmbedding[i] * chunkVec[i];
        normA += queryEmbedding[i] * queryEmbedding[i];
        normB += chunkVec[i] * chunkVec[i];
      }
      const denom = Math.sqrt(normA) * Math.sqrt(normB);
      score = denom > 0 ? dot / denom : 0;
    }

    // Topic affinity weighting so exact domain matches outrank general/related ones
    if (options.topic && options.topic !== "general") {
      if (chunk.topic === options.topic) score += 0.22;
      else if (chunk.topic === "general") score += 0.04;
      else score += 0.08;
    }

    // Boost score if requested house or planet conditions match
    if (options.houses && chunk.conditions.houses) {
      const houseOverlap = options.houses.filter((h) => chunk.conditions.houses?.includes(h)).length;
      if (houseOverlap > 0) score += Math.min(0.20, 0.12 + houseOverlap * 0.03);
    }
    if (options.planets && chunk.conditions.planets) {
      const planetOverlap = options.planets.filter((p) =>
        chunk.conditions.planets?.some((cp) => cp.toLowerCase() === p.toLowerCase())
      ).length;
      if (planetOverlap > 0) score += Math.min(0.20, 0.12 + planetOverlap * 0.03);
    }

    // Hybrid lexical/synonym matching over keywords & title (crucial in offline / non-Gemini mode)
    if (queryTokens && queryTokens.size > 0) {
      let kwMatches = 0;
      for (const kw of chunk.conditions.keywords || []) {
        const kwLower = kw.toLowerCase();
        if (queryLower.includes(kwLower) || queryTokens.has(kwLower)) {
          kwMatches += 2;
        }
      }
      const titleWords = chunk.title.toLowerCase().split(/\W+/);
      for (const tw of titleWords) {
        if (tw.length >= 3 && queryTokens.has(tw)) kwMatches += 1;
      }
      if (kwMatches > 0) {
        score += Math.min(0.32, kwMatches * 0.045);
      }
    }

    results.push({
      ...chunk,
      similarity: score,
    });
  }

  results.sort((a, b) => b.similarity - a.similarity);
  return results.slice(0, limit);
}
