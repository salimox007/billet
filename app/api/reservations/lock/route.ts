// app/api/reservations/lock/route.ts
import { NextRequest, NextResponse } from 'next/server';

export async function POST(req: NextRequest) {
  try {
    const { seatIds, userId } = await req.json();
    const lockExpiry = new Date(Date.now() + 30 * 60 * 1000); // 30 minutes

    // Mock: Simuler le verrouillage des places
    console.log(`🔒 Locked ${seatIds.length} seats for user ${userId}`);

    return NextResponse.json({ success: true, lockExpiry });
  } catch (error) {
    console.error('Error locking seats:', error);
    return NextResponse.json(
      { error: 'Failed to lock seats' },
      { status: 500 }
    );
  }
}
