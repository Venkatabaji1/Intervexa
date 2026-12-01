import { Router } from 'express';
import { getDashboard, getPerformance, getTopicsAnalytics } from '../controllers/analyticsController.js';
import { tokenRequired } from '../middleware/authMiddleware.js';

const router = Router();

router.get('/dashboard', tokenRequired, getDashboard);
router.get('/performance', tokenRequired, getPerformance);
router.get('/topics', tokenRequired, getTopicsAnalytics);

export default router;
