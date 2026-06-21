import { Request, Response } from 'express';
import Stripe from 'stripe';
import { Appointment } from '../models/Appointment.model';
import { sendPaymentConfirmationEmail } from '../utils/email';
import { User } from '../models/User.model';

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY || 'sk_test', {
  apiVersion: '2024-04-10',
});

// Create payment intent for other uses if needed, though appointment booking creates it
export const createIntent = async (req: Request, res: Response) => {
  try {
    const { amount, metadata } = req.body;
    
    const paymentIntent = await stripe.paymentIntents.create({
      amount: Math.round(amount * 100),
      currency: 'usd',
      metadata
    });

    res.status(200).json({ success: true, clientSecret: paymentIntent.client_secret });
  } catch (error: any) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const webhook = async (req: Request, res: Response) => {
  const sig = req.headers['stripe-signature'] as string;

  let event;
  try {
    event = stripe.webhooks.constructEvent(req.body, sig, process.env.STRIPE_WEBHOOK_SECRET || 'whsec_test');
  } catch (err: any) {
    return res.status(400).send(`Webhook Error: ${err.message}`);
  }

  // Handle the event
  switch (event.type) {
    case 'payment_intent.succeeded':
      const paymentIntentSuccess = event.data.object as Stripe.PaymentIntent;
      if (paymentIntentSuccess.metadata.appointmentId) {
        const appointment = await Appointment.findById(paymentIntentSuccess.metadata.appointmentId).populate('serviceId');
        if (appointment) {
          appointment.paymentStatus = 'paid';
          appointment.status = 'confirmed';
          await appointment.save();

          const user = await User.findById(appointment.userId);
          if (user) {
             try {
                await sendPaymentConfirmationEmail(
                  user.email,
                  user.name,
                  paymentIntentSuccess.amount / 100,
                  {
                     serviceName: (appointment.serviceId as any).name,
                     date: new Date(appointment.date).toLocaleDateString(),
                     time: appointment.timeSlot
                  }
                );
             } catch(e) {
               console.error("Email failed on webhook", e);
             }
          }
        }
      }
      break;
    case 'payment_intent.payment_failed':
      const paymentIntentFailed = event.data.object as Stripe.PaymentIntent;
      if (paymentIntentFailed.metadata.appointmentId) {
        const appointment = await Appointment.findById(paymentIntentFailed.metadata.appointmentId);
        if (appointment) {
          appointment.paymentStatus = 'unpaid';
          await appointment.save();
        }
      }
      break;
    default:
      console.log(`Unhandled event type ${event.type}`);
  }

  res.send();
};

export const getPaymentHistory = async (req: Request, res: Response) => {
  try {
    // Only return appointments that have either a stripe ID or are paid/offline etc.
    const { date } = req.query;
    let query: any = {};
    if (date) {
      const d = new Date(date as string);
      const start = new Date(d); start.setUTCHours(0,0,0,0);
      const end = new Date(d); end.setUTCHours(23,59,59,999);
      query.date = { $gte: start, $lte: end };
    }

    const payments = await Appointment.find({
      $or: [
        { paymentMethod: 'online' },
        { paymentStatus: 'paid' }
      ],
      ...query
    })
    .populate('userId', 'name email')
    .populate('serviceId', 'name price')
    .sort({ createdAt: -1 });

    res.status(200).json({ success: true, payments });
  } catch (error: any) {
    res.status(500).json({ success: false, message: error.message });
  }
};
