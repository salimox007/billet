import { NextRequest, NextResponse } from 'next/server';
import { connectToDatabase } from '@/db/connection';
import { Reservation } from '@/schemas/Reservation';
import { Seat } from '@/schemas/Seat';
import { Event } from '@/schemas/Event';
import mongoose from 'mongoose';

export async function POST(req: NextRequest) {
  const session = await mongoose.startSession();
  session.startTransaction();

  try {
    await connectToDatabase();
    const { eventId, seatIds } = await req.json();
    const userId = req.headers.get('user-id');

    if (!userId || !eventId || !seatIds || !Array.isArray(seatIds) || seatIds.length === 0) {
      return NextResponse.json({ error: 'Missing or invalid required fields' }, { status: 400 });
    }

    const userObjectId = mongoose.Types.ObjectId.isValid(userId)
      ? new mongoose.Types.ObjectId(userId)
      : userId;

    const eventObjectId = mongoose.Types.ObjectId.isValid(eventId)
      ? new mongoose.Types.ObjectId(eventId)
      : eventId;

    const seatObjectIds = seatIds.map((id: string) =>
      mongoose.Types.ObjectId.isValid(id) ? new mongoose.Types.ObjectId(id) : id
    );

    // Check if all seats are available (not reserved or locked)
    const seats = await Seat.find({
      _id: { $in: seatObjectIds },
      status: 'available'
    }).session(session);

    if (seats.length !== seatIds.length) {
      await session.abortTransaction();
      return NextResponse.json({ error: 'One or more seats are not available' }, { status: 409 });
    }

    const event = await Event.findById(eventObjectId).session(session);
    if (!event) {
      await session.abortTransaction();
      return NextResponse.json({ error: 'Event not found' }, { status: 404 });
    }

    // Check if event has enough available seats
    if (event.availableSeats < seatIds.length) {
      await session.abortTransaction();
      return NextResponse.json({ error: 'Not enough seats available' }, { status: 409 });
    }

    const totalPrice = seats.reduce((sum: number, seat: any) => sum + seat.price, 0);
    const ticketNumber = `TKT-${Date.now()}-${Math.random().toString(36).substr(2, 9).toUpperCase()}`;

    // Create reservation
    const reservation = await Reservation.create([{
      userId: userObjectId,
      eventId: eventObjectId,
      seatIds: seatObjectIds,
      totalAmount: totalPrice,
      ticketNumber,
      status: 'confirmed',
    }], { session });

    // Update seats to reserved
    await Seat.updateMany(
      { _id: { $in: seatObjectIds } },
      {
        $set: {
          status: 'reserved',
          reservedBy: userObjectId
        }
      },
      { session }
    );

    // Update event available seats
    await Event.findByIdAndUpdate(
      eventObjectId,
      { $inc: { availableSeats: -seatIds.length } },
      { session }
    );

    await session.commitTransaction();

    return NextResponse.json({
      success: true,
      reservation: {
        id: reservation[0]._id,
        ticketNumber: reservation[0].ticketNumber,
        totalPrice: reservation[0].totalAmount,
        seatsCount: seatIds.length,
      },
    });
  } catch (error) {
    await session.abortTransaction();
    console.error('Error creating reservation:', error);
    return NextResponse.json({ error: 'Failed to create reservation' }, { status: 500 });
  } finally {
    session.endSession();
  }
}
