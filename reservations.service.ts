import { Model, Connection, Types } from 'mongoose';
import { Reservation, IReservation } from './schemas/reservation.schema';
import { Seat, ISeat } from './schemas/seat.schema';
import { Event, IEvent } from './schemas/event.schema';

export class ReservationsService {
  private reservationModel: Model<IReservation>;
  private seatModel: Model<ISeat>;
  private eventModel: Model<IEvent>;
  private connection: Connection;

  constructor(connection: Connection) {
    this.connection = connection;
    this.reservationModel = Reservation;
    this.seatModel = Seat;
    this.eventModel = Event;
  }

  static async create(connection: Connection): Promise<ReservationsService> {
    return new ReservationsService(connection);
  }

  async lockSeats(userId: string, seatIds: string[]): Promise<{ success: boolean; lockExpiry: Date }> {
    const now = new Date();
    const lockExpiry = new Date(now.getTime() + 30000); // 30 seconds

    const result = await this.seatModel.updateMany(
      {
        _id: { $in: seatIds.map(id => new Types.ObjectId(id)) },
        status: 'available',
      },
      {
        $set: {
          status: 'locked',
          lockedBy: new Types.ObjectId(userId),
          lockExpiry,
        },
      },
    );

    if (result.modifiedCount !== seatIds.length) {
      throw new Error('Some seats are no longer available');
    }

    return { success: true, lockExpiry };
  }

  /**
   * Create reservation with MongoDB Transaction
   * This guarantees ACID properties and prevents double booking
   */
  async createReservation(userId: string, eventId: string, seatIds: string[]): Promise<any> {
    const session = await this.connection.startSession();
    
    try {
      const result = await session.withTransaction(async () => {
        const userObjId = new Types.ObjectId(userId);
        const eventObjId = new Types.ObjectId(eventId);
        const seatObjIds = seatIds.map(id => new Types.ObjectId(id));

        // Step 1: Verify seats are locked by this user
        const seats = await this.seatModel
          .find({
            _id: { $in: seatObjIds },
            status: 'locked',
            lockedBy: userObjId,
          })
          .session(session);

        if (seats.length !== seatIds.length) {
          throw new Error('Seats not properly locked');
        }

        // Step 2: Update seats to reserved
        await this.seatModel.updateMany(
          {
            _id: { $in: seatObjIds },
            lockedBy: userObjId,
          },
          {
            $set: {
              status: 'reserved',
              reservedBy: userObjId,
              lockedBy: null,
              lockExpiry: null,
            },
          },
          { session },
        );

        // Step 3: Calculate total
        const totalAmount = seats.reduce((sum: number, seat: any) => sum + seat.price, 0);

        // Step 4: Create reservation
        const reservation = new this.reservationModel({
          userId: userObjId,
          eventId: eventObjId,
          seatIds: seatObjIds,
          totalAmount,
          ticketNumber: `TKT-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
          status: 'confirmed',
        });
        await reservation.save({ session });

        // Step 5: Update event available seats
        await this.eventModel.updateOne(
          { _id: eventObjId },
          { $inc: { availableSeats: -seatIds.length } },
          { session },
        );

        return reservation;
      });

      console.log(`✅ Reservation created: ${result?.ticketNumber || 'Unknown'}`);
      return result;

    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : String(error);
      console.error('❌ Transaction failed:', errorMessage);
      throw error;
    } finally {
      await session.endSession();
    }
  }

  async getUserReservations(userId: string): Promise<any[]> {
    return this.reservationModel
      .find({ userId: new Types.ObjectId(userId) })
      .populate('eventId')
      .populate('seatIds')
      .sort({ createdAt: -1 })
      .exec();
  }
}
