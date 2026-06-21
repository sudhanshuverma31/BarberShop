import { Router } from 'express';
import { 
  getSlots, 
  createAppointment, 
  getMyAppointments, 
  getAppointmentById, 
  cancelAppointment, 
  getAdminAppointments, 
  updateAppointmentStatus 
} from '../controllers/appointment.controller';
import { protect, restrictTo } from '../middleware/auth';
import { bookingLimiter } from '../middleware/rateLimiter';

const router = Router();

// Public route to get available slots
router.get('/slots', getSlots);

// Protected user routes
router.post('/', protect, bookingLimiter, createAppointment);
router.get('/my', protect, getMyAppointments);
router.get('/:id', protect, getAppointmentById);
router.patch('/:id/cancel', protect, cancelAppointment);

// Protected admin routes
router.get('/admin/all', protect, restrictTo('admin'), getAdminAppointments);
router.patch('/admin/:id', protect, restrictTo('admin'), updateAppointmentStatus);

export default router;
