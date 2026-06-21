import { Router } from 'express';
import { createReview, getReviews, getReviewStats, hideReview } from '../controllers/review.controller';
import { protect, restrictTo } from '../middleware/auth';

const router = Router();

router.post('/', protect, createReview);
router.get('/', getReviews);
router.get('/stats', getReviewStats);
router.delete('/admin/:id', protect, restrictTo('admin'), hideReview);

export default router;
