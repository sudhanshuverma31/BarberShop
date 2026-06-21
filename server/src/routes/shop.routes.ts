import { Router } from 'express';
import { 
  getShopSettings, updateShopSettings, 
  getServices, createService, updateService, deleteService 
} from '../controllers/shop.controller';
import { protect, restrictTo } from '../middleware/auth';
import { upload } from '../utils/upload';

const router = Router();

// Shop Settings
router.get('/settings', getShopSettings);
router.patch('/admin/settings', protect, restrictTo('admin'), upload.fields([{ name: 'logoUrl' }, { name: 'coverImageUrl' }]), updateShopSettings);

// Services
router.get('/services', getServices); // Using the same file since they are closely related
router.post('/admin/services', protect, restrictTo('admin'), upload.single('image'), createService);
router.patch('/admin/services/:id', protect, restrictTo('admin'), upload.single('image'), updateService);
router.delete('/admin/services/:id', protect, restrictTo('admin'), deleteService);

export default router;
