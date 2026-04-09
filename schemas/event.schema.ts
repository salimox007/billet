import mongoose, { Schema, Document } from 'mongoose';

export interface IEvent extends Document {
  _id: string;
  name: string;
  description?: string;
  date: Date;
  time: string;
  venue: string;
  city: string;
  price: number;
  totalSeats: number;
  availableSeats: number;
  imageUrl?: string;
  createdAt: Date;
  updatedAt: Date;
}

const eventSchema = new Schema<IEvent>(
  {
    name: {
      type: String,
      required: true,
      index: true,
    },
    description: String,
    date: {
      type: Date,
      required: true,
    },
    time: String,
    venue: {
      type: String,
      required: true,
    },
    city: {
      type: String,
      required: true,
    },
    price: {
      type: Number,
      required: true,
      min: 0,
    },
    totalSeats: {
      type: Number,
      required: true,
      min: 1,
    },
    availableSeats: {
      type: Number,
      required: true,
    },
    imageUrl: String,
  },
  {
    timestamps: true,
    collection: 'evenement',
  }
);

export const Event =
  mongoose.models.Event || mongoose.model<IEvent>('Event', eventSchema);
