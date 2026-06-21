import { Router } from 'express';
import { 
  getProducts, getProductById, createProduct, updateProduct, deleteProduct,
  createOrder, getMyOrders, getAdminOrders, updateOrderStatus
} from '../controllers/product.controller';
import { protect, restrictTo } from '../middleware/auth';
import { upload } from '../utils/upload';

const router = Router();

// Products
router.get('/products', getProducts);
router.get('/products/:id', getProductById);
router.post('/admin/products', protect, restrictTo('admin'), upload.single('image'), createProduct);
router.patch('/admin/products/:id', protect, restrictTo('admin'), upload.single('image'), updateProduct);
router.delete('/admin/products/:id', protect, restrictTo('admin'), deleteProduct);

// Orders
router.post('/orders', protect, createOrder);
router.get('/orders/my', protect, getMyOrders);
router.get('/admin/orders', protect, restrictTo('admin'), getAdminOrders);
router.patch('/admin/orders/:id', protect, restrictTo('admin'), updateOrderStatus);

export default router;
