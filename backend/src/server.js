import config from './config/env.js';
import { connectDB } from './config/db.js';
import { createApp } from './app.js';
import { indexKnowledgeBase } from './services/ragService.js';

async function startServer() {
  await connectDB();

  // Warm up RAG knowledge base in MongoDB if empty
  try {
    const ragRes = await indexKnowledgeBase({ force: false });
    if (ragRes.indexed > 0) {
      console.log(`📚 Indexed ${ragRes.indexed} RAG knowledge chunks into MongoDB.`);
    }
  } catch (err) {
    console.warn('⚠️ RAG warm-up skipped:', err.message);
  }

  const app = createApp();
  app.listen(config.port, '0.0.0.0', () => {
    console.log(`🚀 Intervexa Node.js + Express + RAG Backend running on http://127.0.0.1:${config.port}`);
  });
}

startServer();
