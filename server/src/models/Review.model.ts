import mongoose, { Document, Schema } from 'mongoose';
import { IUser } from './User.model';
import { IAppointment } from './Appointment.model';

export interface IReview extends Document {
  userId: mongoose.Types.ObjectId | IUser;
  appointmentId: mongoose.Types.ObjectId | IAppointment;
  rating: number; // 1-5
  comment: string;
  isVisible: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const ReviewSchema = new Schema<IReview>(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    appointmentId: { type: Schema.Types.ObjectId, ref: 'Appointment', required: true, unique: true },
    rating: { type: Number, required: true, min: 1, max: 5 },
    comment: { type: String, required: true },
    isVisible: { type: Boolean, default: true },
  },
  { timestamps: true }
);

export const Review = mongoose.model<IReview>('Review', ReviewSchema);
