// API Routes for database operations
import type { NextRequest } from 'next/server';
import { NextResponse } from 'next/server';
import { connectToDatabase } from '../db/connection';
import { Event } from '../schemas/event.schema';
import { Seat } from '../schemas/seat.schema';
import { Reservation } from '../schemas/reservation.schema';
import { User } from '../schemas/user.schema';
import { Types } from 'mongoose';

// GET /api/events - Fetch all events
export async function GET(req: NextRequest) {
  try {
    await connectToDatabase();
    const events = await Event.find().limit(20);
    return NextResponse.json(events);
  } catch (error) {
    console.error('Error fetching events:', error);
    return NextResponse.json(
      { error: 'Failed to fetch events' },
      { status: 500 }
    );
  }
}

// GET /api/events/[eventId] - Fetch single event with seats
export async function GET_EVENT_SEATS(
  req: NextRequest,
  { params }: { params: Promise<{ eventId: string }> }
) {
  try {
    await connectToDatabase();
    const { eventId } = await params;

    // Get event details
    const event = await Event.findById(eventId);
    if (!event) {
      return NextResponse.json({ error: 'Event not found' }, { status: 404 });
    }

    // Get available seats
    const seats = await Seat.find({
      eventId,
      status: { $in: ['available', 'locked'] },
    });

    return NextResponse.json({ event, seats });
  } catch (error) {
    console.error('Error fetching event details:', error);
    return NextResponse.json(
      { error: 'Failed to fetch event details' },
      { status: 500 }
    );
  }
}

// POST /api/auth/login - User login
export async function POST_LOGIN(req: NextRequest) {
  try {
    await connectToDatabase();
    const { email, password } = await req.json();

    const user = await User.findOne({ email });
    if (!user) {
      return NextResponse.json(
        { error: 'Invalid credentials' },
        { status: 401 }
      );
    }

    // In production, use bcrypt to hash passwords
    if (user.password !== password) {
      return NextResponse.json(
        { error: 'Invalid credentials' },
        { status: 401 }
      );
    }

    return NextResponse.json({
      user: {
        id: user._id,
        email: user.email,
        firstName: user.firstName,
        lastName: user.lastName,
      },
    });
  } catch (error) {
    console.error('Login error:', error);
    return NextResponse.json(
      { error: 'Login failed' },
      { status: 500 }
    );
  }
}

// POST /api/reservations/lock - Lock seats temporarily
export async function POST_LOCK_SEATS(req: NextRequest) {
  try {
    await connectToDatabase();
    const { seatIds, userId } = await req.json();
    const lockExpiry = new Date(Date.now() + 30 * 60 * 1000); // 30 minutes

    const result = await Seat.updateMany(
      {
        _id: { $in: seatIds.map((id: string) => new Types.ObjectId(id)) },
        status: 'available',
      },
      {
        $set: {
          status: 'locked',
          lockedBy: new Types.ObjectId(userId),
          lockExpiry,
        },
      }
    );

    if (result.modifiedCount === 0) {
      return NextResponse.json(
        { error: 'Some seats are no longer available' },
        { status: 409 }
      );
    }

    return NextResponse.json({ success: true, lockExpiry });
  } catch (error) {
    console.error('Error locking seats:', error);
    return NextResponse.json(
      { error: 'Failed to lock seats' },
      { status: 500 }
    );
  }
}

// POST /api/reservations - Create reservation
export async function POST_RESERVATION(req: NextRequest) {
  try {
    await connectToDatabase();
    const { userId, eventId, seatIds } = await req.json();

    const userObjId = new Types.ObjectId(userId);
    const eventObjId = new Types.ObjectId(eventId);
    const seatObjIds = seatIds.map((id: string) => new Types.ObjectId(id));

    // Get seats to calculate total
    const seats = await Seat.find({ _id: { $in: seatObjIds } });
    const totalAmount = seats.reduce((sum: number, seat: any) => sum + seat.price, 0);

    // Create ticket number
    const ticketNumber = `TKT-${Date.now()}-${Math.random()
      .toString(36)
      .substr(2, 9)}`;

    // Update seats to reserved
    await Seat.updateMany(
      { _id: { $in: seatObjIds } },
      {
        $set: {
          status: 'reserved',
          reservedBy: userObjId,
          lockedBy: null,
          lockExpiry: null,
        },
      }
    );

    // Update event available seats
    await Event.findByIdAndUpdate(eventObjId, {
      $inc: { availableSeats: -seatIds.length },
    });

    // Create reservation
    const reservation = new Reservation({
      userId: userObjId,
      eventId: eventObjId,
      seatIds: seatObjIds,
      totalAmount,
      ticketNumber,
      status: 'confirmed',
    });

    await reservation.save();

    return NextResponse.json(
      { success: true, reservation, ticketNumber },
      { status: 201 }
    );
  } catch (error) {
    console.error('Error creating reservation:', error);
    return NextResponse.json(
      { error: 'Failed to create reservation' },
      { status: 500 }
    );
  }
}

// GET /api/reservations/[userId] - Get user reservations
export async function GET_USER_RESERVATIONS(
  req: NextRequest,
  { params }: { params: Promise<{ userId: string }> }
) {
  try {
    await connectToDatabase();
    const { userId } = await params;

    const reservations = await Reservation.find({
      userId: new Types.ObjectId(userId),
    })
      .populate('eventId')
      .populate('seatIds')
      .sort({ createdAt: -1 });

    return NextResponse.json(reservations);
  } catch (error) {
    console.error('Error fetching reservations:', error);
    return NextResponse.json(
      { error: 'Failed to fetch reservations' },
      { status: 500 }
    );
  }
}
