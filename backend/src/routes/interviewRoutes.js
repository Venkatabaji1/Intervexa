import { Router } from 'express';
import {
  startInterview,
  submitAnswer,
  completeInterview,
  getInterviews,
  getInterviewById,
} from '../controllers/interviewController.js';
import { tokenRequired } from '../middleware/authMiddleware.js';

const router = Router();

router.post('/', tokenRequired, startInterview);
router.get('/', tokenRequired, getInterviews);
router.get('/:id', tokenRequired, getInterviewById);
router.post('/:id/answers', tokenRequired, submitAnswer);
router.post('/:id/complete', tokenRequired, completeInterview);

export default router;
