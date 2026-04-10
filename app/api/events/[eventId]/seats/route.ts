import { NextRequest, NextResponse } from 'next/server';
import { connectToDatabase } from '@/db/connection';
import { Seat } from '@/schemas/Seat';
import { Event } from '@/schemas/Event';
import { mockSeats } from '@/lib/mockData';
import mongoose from 'mongoose';

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ eventId: string }> }
) {
  const { eventId } = await params;
  try {
    // Check if user is authenticated
    const userId = req.headers.get('user-id');
    if (!userId) {
      return NextResponse.json({ error: 'Authentication required' }, { status: 401 });
    }

    // Try to connect to database, fallback to mock data if not available
    let seats;
    try {
      await connectToDatabase();

      let query = {};
      if (mongoose.Types.ObjectId.isValid(eventId)) {
        query = { eventId: new mongoose.Types.ObjectId(eventId) };
      } else {
        query = { eventId };
      }

      // Run cleanup first\n      await fetch('http://localhost:3000/api/seats/cleanup', { method: 'POST' });\n      seats = await Seat.find({ ...query, status: { $ne: 'reserved' } });

      if (seats.length === 0) {
        const event = await Event.findById(eventId) || await Event.findOne({ _id: eventId });
        if (!event) {
          return NextResponse.json({ error: 'Event not found' }, { status: 404 });
        }

        const seatsToCreate = [];
        for (let i = 1; i <= 100; i++) {
          seatsToCreate.push({
            eventId: event._id,
            seatNumber: `${String.fromCharCode(64 + Math.ceil(i / 10))}${i % 10 || 10}`,
            price: event.price,
            isReserved: false,
          });
        }
        seats = await Seat.insertMany(seatsToCreate);
      }
    } catch (dbError) {
      console.log('Database not available, using mock data');
      seats = mockSeats[eventId] || mockSeats['1'];
    }

    return NextResponse.json(seats);
  } catch (error) {
    console.error('Error fetching seats:', error);
    const mockSeatsFallback = Array.from({ length: 100 }, (_, i) => ({
      _id: `seat-${eventId}-${i}`,
      seatNumber: `${String.fromCharCode(65 + Math.floor(i / 10))}${(i % 10) + 1}`,
      price: 250,
      isReserved: false,
    }));
    return NextResponse.json(mockSeatsFallback);
  }
}
