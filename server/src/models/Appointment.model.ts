import mongoose, { Document, Schema } from 'mongoose';
import { IUser } from './User.model';
import { IService } from './Service.model';

export interface IAppointment extends Document {
  userId: mongoose.Types.ObjectId | IUser;
  serviceId: mongoose.Types.ObjectId | IService;
  date: Date;
  timeSlot: string;
  status: 'pending' | 'confirmed' | 'cancelled' | 'completed';
  paymentMethod: 'online' | 'offline' | 'pending';
  paymentStatus: 'paid' | 'unpaid' | 'refunded';
  stripePaymentIntentId?: string;
  notes?: string;
  createdAt: Date;
  updatedAt: Date;
}

const AppointmentSchema = new Schema<IAppointment>(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    serviceId: { type: Schema.Types.ObjectId, ref: 'Service', required: true },
    date: { type: Date, required: true },
    timeSlot: { type: String, required: true },
    status: {
      type: String,
      enum: ['pending', 'confirmed', 'cancelled', 'completed'],
      default: 'pending',
    },
    paymentMethod: {
      type: String,
      enum: ['online', 'offline', 'pending'],
      default: 'pending',
    },
    paymentStatus: {
      type: String,
      enum: ['paid', 'unpaid', 'refunded'],
      default: 'unpaid',
    },
    stripePaymentIntentId: { type: String },
    notes: { type: String },
  },
  { timestamps: true }
);

AppointmentSchema.index({ date: 1, timeSlot: 1 });

export const Appointment = mongoose.model<IAppointment>('Appointment', AppointmentSchema);
