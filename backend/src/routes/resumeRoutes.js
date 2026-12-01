import { Router } from 'express';
import {
  uploadResumeMiddleware,
  analyzeResume,
  getResumes,
  getLatestResume,
  getResumeById,
} from '../controllers/resumeController.js';
import { tokenRequired } from '../middleware/authMiddleware.js';

const router = Router();

router.post('/analyze', tokenRequired, uploadResumeMiddleware, analyzeResume);
router.get('/', tokenRequired, getResumes);
router.get('/latest', tokenRequired, getLatestResume);
router.get('/:id', tokenRequired, getResumeById);

export default router;
