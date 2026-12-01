import { Router } from 'express';
import {
  generateQuestions,
  evaluateAnswer,
  chat,
  ragStatus,
  ragIngest,
  ragSearch,
} from '../controllers/aiController.js';
import { uploadResumeMiddleware, analyzeResume } from '../controllers/resumeController.js';
import { tokenRequired } from '../middleware/authMiddleware.js';

const router = Router();

router.post('/generate-questions', tokenRequired, generateQuestions);
router.post('/evaluate-answer', tokenRequired, evaluateAnswer);
router.post('/chat', tokenRequired, chat);
router.post('/analyze-resume', tokenRequired, uploadResumeMiddleware, analyzeResume);

// RAG Management & Retrieval Endpoints
router.get('/rag/status', tokenRequired, ragStatus);
router.post('/rag/ingest', tokenRequired, ragIngest);
router.get('/rag/search', tokenRequired, ragSearch);

export default router;
