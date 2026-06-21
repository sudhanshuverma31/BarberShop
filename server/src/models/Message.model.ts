import mongoose, { Document, Schema } from 'mongoose';
import { IUser } from './User.model';

export interface IMessage extends Document {
  senderId: mongoose.Types.ObjectId | IUser;
  recipientId: mongoose.Types.ObjectId | IUser;
  content: string;
  isRead: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const MessageSchema = new Schema<IMessage>(
  {
    senderId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    recipientId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    content: { type: String, required: true },
    isRead: { type: Boolean, default: false },
  },
  { timestamps: true }
);

export const Message = mongoose.model<IMessage>('Message', MessageSchema);
