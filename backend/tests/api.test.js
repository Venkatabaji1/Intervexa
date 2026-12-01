import test from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import { createApp } from '../src/app.js';
import {
  chunkText,
  computeLocalEmbedding,
  cosineSimilarity,
  retrieveRelevantContext,
} from '../src/services/ragService.js';
import { chatWithAssistant, generateFinalReport } from '../src/services/aiService.js';

function startTestServer() {
  const app = createApp();
  return new Promise((resolve) => {
    const server = http.createServer(app);
    server.listen(0, '127.0.0.1', () => {
      const { port } = server.address();
      resolve({ server, baseUrl: `http://127.0.0.1:${port}` });
    });
  });
}

test('RAG chunkText splits long text with overlap', () => {
  const longText = Array.from({ length: 40 }, (_, i) => `Sentence number ${i} about Node.js and MongoDB.`).join(' ');
  const chunks = chunkText(longText, 300, 50);
  assert.ok(chunks.length > 1);
  assert.ok(chunks.every((c) => c.length <= 300));
});

test('RAG cosineSimilarity returns 1 for identical vectors and 0 for orthogonal', () => {
  const v = computeLocalEmbedding('Python decorators closures');
  assert.ok(Math.abs(cosineSimilarity(v, v) - 1) < 1e-6);
  assert.equal(cosineSimilarity([1, 0, 0], [0, 1, 0]), 0);
});

test('RAG retrieveRelevantContext retrieves matching interview topics', async () => {
  const results = await retrieveRelevantContext('How do MongoDB compound indexes and ESR rule work?', { topK: 3 });
  assert.ok(results.length > 0);
  assert.equal(results[0].topic, 'MongoDB');
});

test('AI chatWithAssistant throws 503 when Gemini API key is unavailable (no fake AI responses)', async () => {
  const { default: config } = await import('../src/config/env.js');
  const origKey = config.geminiApiKey;
  config.geminiApiKey = '';
  try {
    await assert.rejects(
      () =>
        chatWithAssistant({
          userMessage: 'Explain React Virtual DOM and reconciliation',
          history: [],
          candidateContext: { target_role: 'Frontend Developer' },
        }),
      (err) => err.status === 503
    );
  } finally {
    config.geminiApiKey = origKey;
  }
});

test('generateFinalReport calculates average, strong, and weak areas', () => {
  const report = generateFinalReport('Backend Developer', 'Mid-Level', [
    { topic: 'MongoDB', score: 8.5 },
    { topic: 'System Design', score: 5.5 },
  ]);
  assert.equal(report.overall_score, 7);
  assert.equal(report.total_questions, 2);
  assert.equal(report.strong_areas.length, 1);
  assert.equal(report.weak_areas.length, 1);
});

test('Express API endpoints enforce auth and return expected shapes', async () => {
  const { server, baseUrl } = await startTestServer();
  try {
    const healthRes = await fetch(`${baseUrl}/api/health`);
    assert.equal(healthRes.status, 200);
    const healthBody = await healthRes.json();
    assert.equal(healthBody.status, 'success');

    const catsRes = await fetch(`${baseUrl}/api/questions/categories`);
    assert.equal(catsRes.status, 200);
    const catsBody = await catsRes.json();
    assert.ok(catsBody.data.includes('Technical'));

    const topicsRes = await fetch(`${baseUrl}/api/questions/topics?category=Technical`);
    assert.equal(topicsRes.status, 200);
    const topicsBody = await topicsRes.json();
    assert.ok(topicsBody.data.includes('MongoDB'));

    const protectedPaths = [
      { method: 'GET', path: '/api/auth/me' },
      { method: 'GET', path: '/api/analytics/dashboard' },
      { method: 'POST', path: '/api/interviews' },
      { method: 'POST', path: '/api/ai/chat' },
      { method: 'GET', path: '/api/resumes' },
    ];
    for (const ep of protectedPaths) {
      const r = await fetch(`${baseUrl}${ep.path}`, { method: ep.method });
      assert.equal(r.status, 401, `${ep.method} ${ep.path} should require auth`);
    }

    const badReg = await fetch(`${baseUrl}/api/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: 'A', email: 'bad', password: '123', confirm_password: '456' }),
    });
    assert.equal(badReg.status, 400);
  } finally {
    server.close();
  }
});
