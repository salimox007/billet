import { NextRequest, NextResponse } from 'next/server';
import { connectToDatabase } from '@/db/connection';
import { Seat } from '@/schemas/Seat';
import { Event } from '@/schemas/Event';
import mongoose from 'mongoose';

export async function POST(req: NextRequest) {
  try {
    await connectToDatabase();
    const now = new Date();

    // Find expired locks
    const expiredSeats = await Seat.find({
      status: 'locked',
      lockExpiry: { $lt: now }
    });

    if (expiredSeats.length === 0) {
      return NextResponse.json({ success: true, released: 0 });
    }

    const seatIds = expiredSeats.map(s => s._id);
    const eventIds = [...new Set(expiredSeats.map(s => s.eventId.toString()))];

    // Release locks
    const result = await Seat.updateMany(
      {
        _id: { $in: seatIds },
        status: 'locked',
        lockExpiry: { $lt: now }
      },
      {
        $set: {
          status: 'available',
          lockedBy: null,
          lockedAt: null,
          lockExpiry: null
        }
      }
    );

    // Update events available seats (add back)
    for (const eventIdStr of eventIds) {
      await Event.findByIdAndUpdate(
        new mongoose.Types.ObjectId(eventIdStr),
        { $inc: { availableSeats: expiredSeats.filter(s => s.eventId.toString() === eventIdStr).length } }
      );
    }

    return NextResponse.json({ 
      success: true, 
      released: result.modifiedCount,
      details: expiredSeats.map(s => ({ id: s._id, seatNumber: s.seatNumber }))
    });
  } catch (error) {
    console.error('Cleanup error:', error);
    return NextResponse.json({ error: 'Cleanup failed' }, { status: 500 });
  }
}

