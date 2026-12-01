import { Router } from 'express';
import { body } from 'express-validator';
import {
  createCategory,
  createProduct,
  deleteAdminReview,
  deleteCategory,
  deleteProduct,
  getAdminCategories,
  getAdminCustomers,
  getAdminOrders,
  getAdminProducts,
  getAdminReviews,
  getDashboardStats,
  updateOrderStatus,
  updateProduct,
} from '../controllers/adminController.js';
import { protect } from '../middleware/authMiddleware.js';
import { adminOnly } from '../middleware/adminMiddleware.js';
import { validateRequest } from '../middleware/validateMiddleware.js';

const router = Router();

// Server-side authentication and role verification for all admin APIs
router.use(protect, adminOnly);

router.get('/dashboard', getDashboardStats);

router.get('/products', getAdminProducts);
router.post(
  '/products',
  [
    body('name').trim().notEmpty().withMessage('Product name is required'),
    body('brand').trim().notEmpty().withMessage('Brand is required'),
    body('categoryName').trim().notEmpty().withMessage('Category is required'),
    body('price').isFloat({ min: 1 }).withMessage('Valid positive price is required'),
    body('description').trim().notEmpty().withMessage('Description is required'),
    body('image').trim().notEmpty().withMessage('Image URL is required'),
  ],
  validateRequest,
  createProduct
);
router.put('/products/:id', updateProduct);
router.delete('/products/:id', deleteProduct);

router.get('/categories', getAdminCategories);
router.post(
  '/categories',
  [body('name').trim().notEmpty().withMessage('Category name is required')],
  validateRequest,
  createCategory
);
router.delete('/categories/:id', deleteCategory);

router.get('/orders', getAdminOrders);
router.put('/orders/:id/status', updateOrderStatus);

router.get('/customers', getAdminCustomers);

router.get('/reviews', getAdminReviews);
router.delete('/reviews/:id', deleteAdminReview);

export default router;
