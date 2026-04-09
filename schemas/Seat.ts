import mongoose, { Schema, Document } from 'mongoose';

export interface ISeat extends Document {
  eventId: mongoose.Types.ObjectId;
  seatNumber: string;
  price: number;
  isReserved: boolean;
  reservedBy?: mongoose.Types.ObjectId;
}

const SeatSchema = new Schema({
  eventId: { type: Schema.Types.ObjectId, ref: 'Event', required: true },
  seatNumber: { type: String, required: true },
  price: { type: Number, required: true },
  isReserved: { type: Boolean, default: false },
  reservedBy: { type: Schema.Types.ObjectId, ref: 'User' },
  createdAt: { type: Date, default: Date.now },
});

SeatSchema.index({ eventId: 1, seatNumber: 1 }, { unique: true });

export const Seat = mongoose.models.Seat || mongoose.model<ISeat>('Seat', SeatSchema);
