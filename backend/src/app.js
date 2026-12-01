import express from 'express';
import cors from 'cors';
import config from './config/env.js';
import { checkDBHealth } from './config/db.js';
import authRoutes from './routes/authRoutes.js';
import questionRoutes from './routes/questionRoutes.js';
import bookmarkRoutes from './routes/bookmarkRoutes.js';
import interviewRoutes from './routes/interviewRoutes.js';
import resumeRoutes from './routes/resumeRoutes.js';
import analyticsRoutes from './routes/analyticsRoutes.js';
import aiRoutes from './routes/aiRoutes.js';

export function createApp() {
  const app = express();

  app.use(
    cors({
      origin: [config.frontendUrl, 'http://localhost:5173', 'http://127.0.0.1:5173'],
      credentials: true,
    })
  );
  app.use(express.json({ limit: '2mb' }));
  app.use(express.urlencoded({ extended: true }));

  // Health Checks
  app.get('/api/health', (_req, res) => {
    res.status(200).json({
      status: 'success',
      service: 'Intervexa Node.js + Express + RAG API',
      version: '2.0.0',
    });
  });

  app.get('/api/health/db', async (_req, res) => {
    const details = await checkDBHealth();
    const statusCode = details.connected ? 200 : 503;
    res.status(statusCode).json({
      status: details.connected ? 'success' : 'error',
      details,
    });
  });

  // API Routes
  app.use('/api/auth', authRoutes);
  app.use('/api/questions', questionRoutes);
  app.use('/api/bookmarks', bookmarkRoutes);
  app.use('/api/interviews', interviewRoutes);
  app.use('/api/resumes', resumeRoutes);
  app.use('/api/analytics', analyticsRoutes);
  app.use('/api/ai', aiRoutes);

  // 404 Handler
  app.use('/api', (_req, res) => {
    res.status(404).json({ status: 'error', message: 'API endpoint not found.' });
  });

  // Centralized Error Handler (Multer & General Errors)
  app.use((err, _req, res, _next) => {
    if (err.code === 'LIMIT_FILE_SIZE') {
      return res.status(400).json({ status: 'error', message: 'File exceeds maximum 5MB size limit.' });
    }
    const status = err.status || 400;
    return res.status(status).json({
      status: 'error',
      message: err.message || 'Internal server error.',
    });
  });

  return app;
}

export default createApp;
