import mongoose, { Schema, Document, Types } from 'mongoose';

export interface IReservation extends Document {
  _id: string;
  userId: Types.ObjectId;
  eventId: Types.ObjectId;
  seatIds: Types.ObjectId[];
  totalAmount: number;
  ticketNumber: string;
  status: 'confirmed' | 'cancelled' | 'expired';
  expiresAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

const reservationSchema = new Schema<IReservation>(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    eventId: {
      type: Schema.Types.ObjectId,
      ref: 'Event',
      required: true,
      index: true,
    },
    seatIds: [
      {
        type: Schema.Types.ObjectId,
        ref: 'Seat',
      },
    ],
    totalAmount: {
      type: Number,
      required: true,
      min: 0,
    },
    ticketNumber: {
      type: String,
      required: true,
      unique: true,
      index: true,
    },
    status: {
      type: String,
      enum: ['confirmed', 'cancelled', 'expired'],
      default: 'confirmed',
      index: true,
    },
    expiresAt: Date,
  },
  {
    timestamps: true,
    collection: 'reservations',
  }
);

export const Reservation =
  mongoose.models.Reservation ||
  mongoose.model<IReservation>('Reservation', reservationSchema);
