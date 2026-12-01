import { Router } from 'express';
import { addBookmark, removeBookmark, getBookmarks } from '../controllers/bookmarkController.js';
import { tokenRequired } from '../middleware/authMiddleware.js';

const router = Router();

router.get('/', tokenRequired, getBookmarks);
router.post('/', tokenRequired, addBookmark);
router.delete('/:id', tokenRequired, removeBookmark);

export default router;
