import { Router } from 'express';
import { body } from 'express-validator';
import { aiChat, getRecommendations, productFinder } from '../controllers/aiController.js';
import { validateRequest } from '../middleware/validateMiddleware.js';

const router = Router();

router.post(
  '/chat',
  [body('message').trim().notEmpty().withMessage('Message cannot be empty')],
  validateRequest,
  aiChat
);
router.post('/finder', productFinder);
router.get('/recommendations', getRecommendations);

export default router;
