import { Router } from 'express';
import {
  getQuestions,
  getQuestionById,
  createQuestion,
  getCategories,
  getTopics,
  markQuestionCompleted,
} from '../controllers/questionController.js';
import { tokenRequired, optionalToken } from '../middleware/authMiddleware.js';

const router = Router();

router.get('/categories', getCategories);
router.get('/topics', getTopics);
router.get('/', optionalToken, getQuestions);
router.post('/', tokenRequired, createQuestion);
router.get('/:id', optionalToken, getQuestionById);
router.post('/:id/complete', tokenRequired, markQuestionCompleted);

export default router;
