import express from 'express';
import http from 'http';
import cors from 'cors';
import helmet from 'helmet';
import mongoose from 'mongoose';
import dotenv from 'dotenv';
import { setupSocket } from './socket/chat.socket';
import { apiLimiter } from './middleware/rateLimiter';

// Routes
import authRoutes from './routes/auth.routes';
import appointmentRoutes from './routes/appointment.routes';
import paymentRoutes from './routes/payment.routes';
import reviewRoutes from './routes/review.routes';
import productRoutes from './routes/product.routes'; // handles products & orders
import shopRoutes from './routes/shop.routes'; // handles shop settings & services
import cookieParser from 'cookie-parser';

dotenv.config();

const app = express();
const server = http.createServer(app);

// Socket.io
setupSocket(server);

// Middleware
app.use(helmet());
app.use(cors({
  origin: process.env.CLIENT_URL || 'http://localhost:5173',
  credentials: true
}));

// Payment webhook needs raw body
app.use('/api/payments/webhook', paymentRoutes);

app.use(express.json());
app.use(cookieParser());
app.use('/api/', apiLimiter);

// Routes mounting
app.use('/api/auth', authRoutes);
app.use('/api/appointments', appointmentRoutes);
app.use('/api/payments', paymentRoutes);
app.use('/api/reviews', reviewRoutes);
app.use('/api', productRoutes); // Contains /products and /orders
app.use('/api/shop', shopRoutes);

// Database connection
const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/barberpro';

mongoose.connect(MONGODB_URI)
  .then(() => {
    console.log('Connected to MongoDB');
    const PORT = process.env.PORT || 5000;
    server.listen(PORT, () => {
      console.log(`Server running on port ${PORT}`);
    });
  })
  .catch((err) => {
    console.error('Failed to connect to MongoDB', err);
  });
