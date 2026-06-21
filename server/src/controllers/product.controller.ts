import { Request, Response } from 'express';
import mongoose from 'mongoose';
import { Product } from '../models/Product.model';
import { Order } from '../models/Order.model';
import Stripe from 'stripe';

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY || 'sk_test', {
  apiVersion: '2024-04-10',
});

// Products
export const getProducts = async (req: Request, res: Response) => {
  try {
    const page = parseInt(req.query.page as string) || 1;
    const limit = parseInt(req.query.limit as string) || 10;
    const category = req.query.category as string;
    const search = req.query.search as string;

    let query: any = { isActive: true };
    if (category) query.category = category;
    if (search) query.name = { $regex: search, $options: 'i' };

    const products = await Product.find(query)
      .skip((page - 1) * limit)
      .limit(limit);
    
    const total = await Product.countDocuments(query);

    res.status(200).json({
      success: true,
      products,
      totalPages: Math.ceil(total / limit),
      currentPage: page
    });
  } catch (error: any) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const getProductById = async (req: Request, res: Response) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) return res.status(404).json({ success: false, message: 'Product not found' });
    res.status(200).json({ success: true, product });
  } catch (error: any) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const createProduct = async (req: Request, res: Response) => {
  try {
    const { name, description, price, discountPrice, stock, category, isActive } = req.body;
    let imageUrl = '';
    
    if (req.file) {
      imageUrl = (req.file as any).path;
    }

    const product = await Product.create({
      name, description, price, discountPrice, stock, category, isActive, imageUrl
    });

    res.status(201).json({ success: true, product });
  } catch (error: any) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const updateProduct = async (req: Request, res: Response) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) return res.status(404).json({ success: false, message: 'Product not found' });

    if (req.file) {
      product.imageUrl = (req.file as any).path;
    }

    Object.assign(product, req.body);
    await product.save();

    res.status(200).json({ success: true, product });
  } catch (error: any) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const deleteProduct = async (req: Request, res: Response) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) return res.status(404).json({ success: false, message: 'Product not found' });

    product.isActive = false;
    await product.save();

    res.status(200).json({ success: true, message: 'Product deleted' });
  } catch (error: any) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// Orders
export const createOrder = async (req: Request, res: Response) => {
  const session = await mongoose.startSession();
  session.startTransaction();

  try {
    const { items, paymentMethod, shippingAddress } = req.body;
    
    let totalAmount = 0;
    
    // Validate stock and calc total
    for (const item of items) {
      const product = await Product.findById(item.productId).session(session);
      if (!product || product.stock < item.quantity || !product.isActive) {
        throw new Error(`Product ${item.name} is out of stock or unavailable`);
      }
      totalAmount += product.price * item.quantity;
      
      // decrement stock
      product.stock -= item.quantity;
      await product.save({ session });
    }

    const order = new Order({
      userId: req.user?.id,
      items,
      totalAmount,
      paymentMethod,
      shippingAddress,
      status: 'pending',
      paymentStatus: paymentMethod === 'offline' ? 'unpaid' : 'pending'
    });

    let clientSecret = undefined;
    if (paymentMethod === 'online') {
       const paymentIntent = await stripe.paymentIntents.create({
         amount: Math.round(totalAmount * 100),
         currency: 'usd',
         metadata: { orderId: order.id.toString(), userId: req.user?.id.toString() || '' }
       });
       order.stripePaymentIntentId = paymentIntent.id;
       clientSecret = paymentIntent.client_secret;
    }

    await order.save({ session });
    await session.commitTransaction();

    res.status(201).json({ success: true, order, clientSecret });
  } catch (error: any) {
    await session.abortTransaction();
    res.status(500).json({ success: false, message: error.message });
  } finally {
    session.endSession();
  }
};

export const getMyOrders = async (req: Request, res: Response) => {
  try {
    const page = parseInt(req.query.page as string) || 1;
    const limit = parseInt(req.query.limit as string) || 10;
    
    const orders = await Order.find({ userId: req.user?.id })
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit);
      
    res.status(200).json({ success: true, orders });
  } catch (error: any) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const getAdminOrders = async (req: Request, res: Response) => {
  try {
    const { status, paymentMethod } = req.query;
    let query: any = {};
    if (status) query.status = status;
    if (paymentMethod) query.paymentMethod = paymentMethod;

    const orders = await Order.find(query).populate('userId', 'name email').sort({ createdAt: -1 });
    res.status(200).json({ success: true, orders });
  } catch (error: any) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const updateOrderStatus = async (req: Request, res: Response) => {
  try {
    const { status, paymentStatus } = req.body;
    const order = await Order.findById(req.params.id);
    if (!order) return res.status(404).json({ success: false, message: 'Order not found' });

    if (status) order.status = status;
    if (paymentStatus) order.paymentStatus = paymentStatus;

    await order.save();
    res.status(200).json({ success: true, order });
  } catch (error: any) {
    res.status(500).json({ success: false, message: error.message });
  }
};
