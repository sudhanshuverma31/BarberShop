import { Request, Response } from 'express';
import mongoose from 'mongoose';
import { Appointment } from '../models/Appointment.model';
import { ShopSettings } from '../models/ShopSettings.model';
import { Service } from '../models/Service.model';
import { generateTimeSlots, isSlotAvailable } from '../utils/slots';
import { sendBookingConfirmationEmail } from '../utils/email';
import Stripe from 'stripe';

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY || 'sk_test', {
  apiVersion: '2024-04-10',
});
export const getSlots = async (req: Request, res: Response) => {
  try {
    const dateQuery = req.query.date as string;
    if (!dateQuery) {
      return res.status(400).json({ success: false, message: 'Date is required' });
    }

    const date = new Date(dateQuery);
    if (isNaN(date.getTime())) {
      return res.status(400).json({ success: false, message: 'Invalid date format' });
    }

    if (date < new Date(new Date().setHours(0, 0, 0, 0))) {
      return res.status(400).json({ success: false, message: 'Cannot book past dates' });
    }

    const settings = await ShopSettings.findOne();
    if (!settings) {
      return res.status(500).json({ success: false, message: 'Shop settings not configured' });
    }

    const dayOfWeek = date.getDay();
    if (settings.closedDays.includes(dayOfWeek)) {
      return res.status(400).json({ success: false, message: 'Shop is closed on this day' });
    }

    const allSlots = generateTimeSlots(
      settings.openingTime,
      settings.closingTime,
      settings.slotDuration,
      settings.breakStart,
      settings.breakEnd
    );

    const start = new Date(date);
    start.setUTCHours(0,0,0,0);
    const end = new Date(date);
    end.setUTCHours(23,59,59,999);

    const bookedAppointments = await Appointment.find({
      date: { $gte: start, $lte: end },
      status: { $in: ['pending', 'confirmed'] }
    });

    const bookedSlots = bookedAppointments.map(a => a.timeSlot);

    const slots = allSlots.map(time => ({
      time,
      available: !bookedSlots.includes(time)
    }));

    res.status(200).json({ success: true, date: dateQuery, slots });
  } catch (error: any) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const createAppointment = async (req: Request, res: Response) => {
  const session = await mongoose.startSession();
  session.startTransaction();

  try {
    const { serviceId, date, timeSlot, paymentMethod, notes } = req.body;
    
    // Validate required fields
    if (!serviceId || !date || !timeSlot || !paymentMethod) {
      await session.abortTransaction();
      return res.status(400).json({ 
        success: false, 
        message: 'serviceId, date, timeSlot, and paymentMethod are required' 
      });
    }
    
    if (!req.user) {
       await session.abortTransaction();
       return res.status(401).json({ success: false, message: 'Unauthorized' });
    }

    const service = await Service.findById(serviceId);
    if (!service) {
      await session.abortTransaction();
      return res.status(404).json({ success: false, message: 'Service not found' });
    }

    const bookingDate = new Date(date);
    const start = new Date(bookingDate);
    start.setUTCHours(0,0,0,0);
    const end = new Date(bookingDate);
    end.setUTCHours(23,59,59,999);

    // Double-booking check with findOneAndUpdate / pessimistic lock via atomic operation simulation
    // We can just rely on the transaction read and subsequent save
    const existing = await Appointment.findOne({
      date: { $gte: start, $lte: end },
      timeSlot,
      status: { $in: ['pending', 'confirmed'] }
    }).session(session);

    if (existing) {
      await session.abortTransaction();
      return res.status(400).json({ success: false, message: 'Slot is already booked' });
    }

    let appointment = new Appointment({
      userId: req.user.id,
      serviceId,
      date: bookingDate,
      timeSlot,
      paymentMethod,
      notes,
      status: paymentMethod === 'offline' ? 'confirmed' : 'pending',
      paymentStatus: 'unpaid'
    });

    await appointment.save({ session });

    let clientSecret = undefined;

    if (paymentMethod === 'online') {
      const paymentIntent = await stripe.paymentIntents.create({
        amount: Math.round(service.price * 100),
        currency: 'usd',
        metadata: {
          appointmentId: appointment.id.toString(),
          userId: req.user.id.toString()
        }
      });
      
      appointment.stripePaymentIntentId = paymentIntent.id;
      await appointment.save({ session });
      clientSecret = paymentIntent.client_secret;
    }

    await session.commitTransaction();

    if (paymentMethod === 'offline') {
      try {
        await sendBookingConfirmationEmail(req.user.email, req.user.name, {
          serviceName: service.name,
          date: bookingDate.toLocaleDateString(),
          time: timeSlot,
          paymentMethod: 'Pay at shop'
        });
      } catch(e) {
        console.error('Email error', e);
      }
    }

    res.status(201).json({
      success: true,
      appointment,
      clientSecret
    });

  } catch (error: any) {
    await session.abortTransaction();
    res.status(500).json({ success: false, message: error.message });
  } finally {
    session.endSession();
  }
};

export const getMyAppointments = async (req: Request, res: Response) => {
  try {
    const page = parseInt(req.query.page as string) || 1;
    const limit = parseInt(req.query.limit as string) || 10;
    
    const appointments = await Appointment.find({ userId: req.user?.id })
      .populate('serviceId', 'name duration price imageUrl')
      .sort({ date: -1, timeSlot: -1 })
      .skip((page - 1) * limit)
      .limit(limit);

    const total = await Appointment.countDocuments({ userId: req.user?.id });

    res.status(200).json({
      success: true,
      appointments,
      totalPages: Math.ceil(total / limit),
      currentPage: page
    });
  } catch (error: any) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const getAppointmentById = async (req: Request, res: Response) => {
  try {
    const appointment = await Appointment.findById(req.params.id)
      .populate('serviceId')
      .populate('userId', 'name email phone');

    if (!appointment) {
      return res.status(404).json({ success: false, message: 'Appointment not found' });
    }

    if (req.user?.role !== 'admin' && appointment.userId._id.toString() !== req.user?.id) {
      return res.status(403).json({ success: false, message: 'Forbidden' });
    }

    res.status(200).json({ success: true, appointment });
  } catch (error: any) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const cancelAppointment = async (req: Request, res: Response) => {
  try {
    const appointment = await Appointment.findById(req.params.id);
    
    if (!appointment) {
      return res.status(404).json({ success: false, message: 'Appointment not found' });
    }

    if (req.user?.role !== 'admin' && appointment.userId.toString() !== req.user?.id) {
      return res.status(403).json({ success: false, message: 'Forbidden' });
    }

    // Check if >2h before
    const aptDateTime = new Date(appointment.date);
    const [hours, minutes] = appointment.timeSlot.split(':').map(Number);
    aptDateTime.setHours(hours, minutes, 0, 0);

    const now = new Date();
    const diffHours = (aptDateTime.getTime() - now.getTime()) / (1000 * 60 * 60);

    if (diffHours < 2 && req.user?.role !== 'admin') {
      return res.status(400).json({ success: false, message: 'Cannot cancel within 2 hours of appointment' });
    }

    appointment.status = 'cancelled';
    await appointment.save();

    res.status(200).json({ success: true, message: 'Appointment cancelled successfully' });
  } catch (error: any) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const getAdminAppointments = async (req: Request, res: Response) => {
  try {
    const { date, status, paymentMethod } = req.query;
    let query: any = {};

    if (date) {
      const d = new Date(date as string);
      const start = new Date(d); start.setUTCHours(0,0,0,0);
      const end = new Date(d); end.setUTCHours(23,59,59,999);
      query.date = { $gte: start, $lte: end };
    }
    if (status) query.status = status;
    if (paymentMethod) query.paymentMethod = paymentMethod;

    const appointments = await Appointment.find(query)
      .populate('userId', 'name email')
      .populate('serviceId', 'name price')
      .sort({ date: 1, timeSlot: 1 });

    res.status(200).json({ success: true, appointments });
  } catch (error: any) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const updateAppointmentStatus = async (req: Request, res: Response) => {
  try {
    const { status, paymentStatus } = req.body;
    const appointment = await Appointment.findById(req.params.id);

    if (!appointment) {
      return res.status(404).json({ success: false, message: 'Appointment not found' });
    }

    if (status) appointment.status = status;
    if (paymentStatus) appointment.paymentStatus = paymentStatus;

    await appointment.save();

    res.status(200).json({ success: true, appointment });
  } catch (error: any) {
    res.status(500).json({ success: false, message: error.message });
  }
};
