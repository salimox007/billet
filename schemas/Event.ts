import mongoose, { Schema, Document } from 'mongoose';

export interface IEvent extends Document {
  name: string;
  price: number;
  venue: string;
  city: string;
  availableSeats: number;
  totalSeats: number;
  description?: string;
  date?: Date;
}

const EventSchema = new Schema({
  name: { type: String, required: true },
  price: { type: Number, required: true },
  venue: { type: String, required: true },
  city: { type: String, required: true },
  availableSeats: { type: Number, required: true, default: 100 },
  totalSeats: { type: Number, required: true, default: 100 },
  description: { type: String },
  date: { type: Date, default: () => new Date() },
  image: { type: String },
  createdAt: { type: Date, default: Date.now },
});

export const Event = mongoose.models.Event || mongoose.model<IEvent>('Event', EventSchema);
