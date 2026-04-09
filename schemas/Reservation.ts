import mongoose, { Schema, Document } from 'mongoose';

export interface IReservation extends Document {
  userId: mongoose.Types.ObjectId;
  eventId: mongoose.Types.ObjectId;
  seats: mongoose.Types.ObjectId[];
  totalPrice: number;
  ticketNumber: string;
  status: 'pending' | 'confirmed' | 'cancelled';
  expiresAt: Date;
}

const ReservationSchema = new Schema({
  userId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  eventId: { type: Schema.Types.ObjectId, ref: 'Event', required: true },
  seats: [{ type: Schema.Types.ObjectId, ref: 'Seat' }],
  totalPrice: { type: Number, required: true },
  ticketNumber: { type: String, unique: true, required: true },
  status: { type: String, enum: ['pending', 'confirmed', 'cancelled'], default: 'confirmed' },
  expiresAt: { type: Date, default: () => new Date(Date.now() + 30 * 60 * 1000) },
  createdAt: { type: Date, default: Date.now },
});

export const Reservation = mongoose.models.Reservation || mongoose.model<IReservation>('Reservation', ReservationSchema);
