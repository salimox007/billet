import mongoose, { Schema, Document, Types } from 'mongoose';

export interface ISeat extends Document {
  _id: string;
  eventId: Types.ObjectId;
  seatNumber: string;
  row: string;
  column: number;
  price: number;
  status: 'available' | 'reserved' | 'locked';
  lockedBy?: Types.ObjectId;
  lockedAt?: Date;
  lockExpiry?: Date;
  reservedBy?: Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
}

const seatSchema = new Schema<ISeat>(
  {
    eventId: {
      type: Schema.Types.ObjectId,
      ref: 'Event',
      required: true,
      index: true,
    },
    seatNumber: {
      type: String,
      required: true,
    },
    row: {
      type: String,
      required: true,
    },
    column: {
      type: Number,
      required: true,
    },
    price: {
      type: Number,
      required: true,
      min: 0,
    },
    status: {
      type: String,
      enum: ['available', 'reserved', 'locked'],
      default: 'available',
      index: true,
    },
    lockedBy: {
      type: Schema.Types.ObjectId,
      ref: 'User',
    },
    lockedAt: Date,
    lockExpiry: Date,
    reservedBy: {
      type: Schema.Types.ObjectId,
      ref: 'User',
    },
  },
  {
    timestamps: true,
    collection: 'places',
  }
);

// Compound index for efficient queries
seatSchema.index({ eventId: 1, status: 1 });

export const Seat =
  mongoose.models.Seat || mongoose.model<ISeat>('Seat', seatSchema);
