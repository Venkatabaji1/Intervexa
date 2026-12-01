import config from '../config/env.js';
import { isDBConnected } from '../config/db.js';
import KnowledgeChunk from '../models/KnowledgeChunk.js';
import Question from '../models/Question.js';
import KNOWLEDGE_BASE_DOCS from '../data/knowledgeBase.js';

const EMBEDDING_MODEL = 'text-embedding-004';
const LOCAL_DIM = 128;

function hasValidGeminiKey() {
  const key = config.geminiApiKey || '';
  return Boolean(key && !key.includes('your_gemini_api_key'));
}

/**
 * Split long text into overlapping chunks suitable for RAG retrieval.
 */
export function chunkText(text, chunkSize = 700, overlap = 120) {
  const clean = String(text || '').replace(/\r\n/g, '\n').trim();
  if (!clean) return [];
  if (clean.length <= chunkSize) return [clean];

  const chunks = [];
  let start = 0;
  while (start < clean.length) {
    let end = Math.min(start + chunkSize, clean.length);
    if (end < clean.length) {
      const lastBreak = Math.max(clean.lastIndexOf('\n', end), clean.lastIndexOf('. ', end));
      if (lastBreak > start + chunkSize * 0.4) {
        end = lastBreak + 1;
      }
    }
    const slice = clean.slice(start, end).trim();
    if (slice) chunks.push(slice);
    if (end >= clean.length) break;
    start = Math.max(start + 1, end - overlap);
  }
  return chunks;
}

/**
 * Deterministic local hashed-n-gram embedding (fallback when offline or API key missing).
 */
export function computeLocalEmbedding(text) {
  const vec = new Array(LOCAL_DIM).fill(0);
  const tokens = String(text || '')
    .toLowerCase()
    .replace(/[^a-z0-9+#.\s]/g, ' ')
    .split(/\s+/)
    .filter((t) => t.length > 1);

  for (const token of tokens) {
    let hash = 2166136261;
    for (let i = 0; i < token.length; i++) {
      hash ^= token.charCodeAt(i);
      hash = Math.imul(hash, 16777619);
    }
    const idx = Math.abs(hash) % LOCAL_DIM;
    vec[idx] += 1;
  }

  const norm = Math.sqrt(vec.reduce((sum, v) => sum + v * v, 0)) || 1;
  return vec.map((v) => v / norm);
}

/**
 * Generate a vector embedding via Gemini Embedding API, with local fallback.
 */
export async function generateEmbedding(text) {
  const input = String(text || '').slice(0, 2000).trim();
  if (!input) {
    return { embedding: computeLocalEmbedding(''), model: 'local-hash' };
  }

  if (hasValidGeminiKey()) {
    try {
      const url = `https://generativelanguage.googleapis.com/v1beta/models/${EMBEDDING_MODEL}:embedContent?key=${config.geminiApiKey}`;
      const res = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          model: `models/${EMBEDDING_MODEL}`,
          content: { parts: [{ text: input }] },
        }),
        signal: AbortSignal.timeout(8000),
      });

      if (res.ok) {
        const data = await res.json();
        const values = data?.embedding?.values;
        if (Array.isArray(values) && values.length > 0) {
          return { embedding: values, model: EMBEDDING_MODEL };
        }
      }
    } catch {
      // Fall back to local embedding cleanly
    }
  }

  return { embedding: computeLocalEmbedding(input), model: 'local-hash' };
}

/**
 * Cosine similarity between two equal-length numeric vectors.
 */
export function cosineSimilarity(vecA, vecB) {
  if (!Array.isArray(vecA) || !Array.isArray(vecB) || vecA.length === 0 || vecA.length !== vecB.length) {
    return 0;
  }
  let dot = 0;
  let normA = 0;
  let normB = 0;
  for (let i = 0; i < vecA.length; i++) {
    dot += vecA[i] * vecB[i];
    normA += vecA[i] * vecA[i];
    normB += vecB[i] * vecB[i];
  }
  const denom = Math.sqrt(normA) * Math.sqrt(normB);
  return denom === 0 ? 0 : dot / denom;
}

/**
 * Lexical keyword overlap score in [0, 1] to boost exact technical term matches.
 */
function lexicalOverlapScore(query, content) {
  const qTokens = new Set(
    String(query || '')
      .toLowerCase()
      .split(/\W+/)
      .filter((t) => t.length > 2)
  );
  if (qTokens.size === 0) return 0;
  const lowerContent = String(content || '').toLowerCase();
  let hits = 0;
  for (const tok of qTokens) {
    if (lowerContent.includes(tok)) hits += 1;
  }
  return hits / qTokens.size;
}

/**
 * Index curated Knowledge Base documents and existing Question Bank into MongoDB `knowledge_chunks`.
 */
export async function indexKnowledgeBase({ force = false } = {}) {
  if (!isDBConnected()) return { indexed: 0, skipped: true };

  if (!force) {
    const existingCount = await KnowledgeChunk.countDocuments({ source_type: 'knowledge_base' });
    if (existingCount >= KNOWLEDGE_BASE_DOCS.length) {
      return { indexed: 0, already_indexed: existingCount };
    }
  } else {
    await KnowledgeChunk.deleteMany({ source_type: 'knowledge_base' });
  }

  let indexed = 0;
  for (const doc of KNOWLEDGE_BASE_DOCS) {
    const chunks = chunkText(doc.content, 750, 100);
    for (let i = 0; i < chunks.length; i++) {
      const sourceId = `${doc.source_id}#${i}`;
      const exists = await KnowledgeChunk.findOne({ source_id: sourceId }).lean();
      if (exists && !force) continue;

      const { embedding, model } = await generateEmbedding(`${doc.title}\n${doc.topic}\n${chunks[i]}`);
      await KnowledgeChunk.updateOne(
        { source_id: sourceId },
        {
          $set: {
            source_id: sourceId,
            source_type: 'knowledge_base',
            user_id: null,
            title: doc.title,
            topic: doc.topic,
            category: doc.category,
            content: chunks[i],
            embedding,
            embedding_model: model,
            created_at: new Date(),
          },
        },
        { upsert: true }
      );
      indexed += 1;
    }
  }

  // Also index questions from `questions` collection that aren't indexed yet
  const questions = await Question.find({}).limit(100).lean();
  for (const q of questions) {
    const sourceId = `question:${q._id}`;
    const exists = await KnowledgeChunk.findOne({ source_id: sourceId }).lean();
    if (exists && !force) continue;

    const text = `Question (${q.category} - ${q.topic} - ${q.difficulty}): ${q.question}\nSample Answer: ${q.sample_answer || ''}\nExplanation: ${q.explanation || ''}`;
    const { embedding, model } = await generateEmbedding(text);
    await KnowledgeChunk.updateOne(
      { source_id: sourceId },
      {
        $set: {
          source_id: sourceId,
          source_type: 'question_bank',
          user_id: null,
          title: `${q.topic} Practice Question`,
          topic: q.topic || 'General',
          category: q.category || 'Technical',
          content: text,
          embedding,
          embedding_model: model,
          created_at: new Date(),
        },
      },
      { upsert: true }
    );
    indexed += 1;
  }

  return { indexed };
}

/**
 * Chunk, embed, and store a user's uploaded resume in MongoDB for personalized RAG.
 */
export async function indexResumeChunks(userId, filename, rawText) {
  if (!isDBConnected() || !userId || !rawText) return 0;

  const chunks = chunkText(rawText, 650, 100);
  if (chunks.length === 0) return 0;

  // Remove previous chunks for this user's resume to keep context current
  await KnowledgeChunk.deleteMany({ user_id: userId, source_type: 'resume' });

  let count = 0;
  for (let i = 0; i < chunks.length; i++) {
    const { embedding, model } = await generateEmbedding(chunks[i]);
    await KnowledgeChunk.create({
      source_id: `resume:${userId}:${filename}#${i}`,
      source_type: 'resume',
      user_id: userId,
      title: `Candidate Resume (${filename})`,
      topic: 'Resume',
      category: 'Candidate Profile',
      content: chunks[i],
      embedding,
      embedding_model: model,
    });
    count += 1;
  }
  return count;
}

/**
 * Retrieve top-k relevant knowledge chunks for a query using hybrid vector + lexical similarity.
 * Searches public knowledge_base + question_bank + the authenticated user's resume chunks.
 */
export async function retrieveRelevantContext(query, { userId = null, topK = 4, sourceTypes = null } = {}) {
  const cleanQuery = String(query || '').trim();
  if (!cleanQuery) return [];

  // Fallback to in-memory KNOWLEDGE_BASE_DOCS if DB is unavailable
  if (!isDBConnected()) {
    const qVec = computeLocalEmbedding(cleanQuery);
    return KNOWLEDGE_BASE_DOCS.map((doc) => {
      const dVec = computeLocalEmbedding(`${doc.title} ${doc.topic} ${doc.content}`);
      const score = 0.65 * cosineSimilarity(qVec, dVec) + 0.35 * lexicalOverlapScore(cleanQuery, doc.content);
      return {
        source_id: doc.source_id,
        source_type: 'knowledge_base',
        title: doc.title,
        topic: doc.topic,
        content: doc.content,
        score: Number(score.toFixed(3)),
      };
    })
      .sort((a, b) => b.score - a.score)
      .slice(0, topK);
  }

  // Ensure knowledge base is seeded on first query
  await indexKnowledgeBase({ force: false });

  const filter = {
    $or: [{ user_id: null }, ...(userId ? [{ user_id: userId }] : [])],
  };
  if (Array.isArray(sourceTypes) && sourceTypes.length > 0) {
    filter.source_type = { $in: sourceTypes };
  }

  const candidates = await KnowledgeChunk.find(filter).lean();
  if (!candidates.length) return [];

  const { embedding: queryVec, model: queryModel } = await generateEmbedding(cleanQuery);
  const localQueryVec = computeLocalEmbedding(cleanQuery);

  const scored = candidates.map((chunk) => {
    let vecSim = 0;
    if (chunk.embedding_model === queryModel && chunk.embedding?.length === queryVec.length) {
      vecSim = cosineSimilarity(queryVec, chunk.embedding);
    } else {
      vecSim = cosineSimilarity(localQueryVec, computeLocalEmbedding(chunk.content));
    }
    const lexSim = lexicalOverlapScore(cleanQuery, `${chunk.title} ${chunk.topic} ${chunk.content}`);
    const combined = 0.65 * vecSim + 0.35 * lexSim;
    return {
      source_id: chunk.source_id,
      source_type: chunk.source_type,
      title: chunk.title,
      topic: chunk.topic,
      content: chunk.content,
      score: Number(combined.toFixed(3)),
    };
  });

  return scored.sort((a, b) => b.score - a.score).slice(0, topK);
}

export async function getRagStatus(userId = null) {
  if (!isDBConnected()) {
    return { connected: false, total_chunks: 0 };
  }
  const [kbCount, qCount, resumeCount] = await Promise.all([
    KnowledgeChunk.countDocuments({ source_type: 'knowledge_base' }),
    KnowledgeChunk.countDocuments({ source_type: 'question_bank' }),
    userId ? KnowledgeChunk.countDocuments({ source_type: 'resume', user_id: userId }) : Promise.resolve(0),
  ]);
  return {
    connected: true,
    embedding_provider: hasValidGeminiKey() ? `gemini (${EMBEDDING_MODEL})` : 'local-hash + lexical hybrid',
    knowledge_base_chunks: kbCount,
    question_bank_chunks: qCount,
    user_resume_chunks: resumeCount,
    total_chunks: kbCount + qCount + resumeCount,
  };
}
