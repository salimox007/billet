# Reservation Lock System Implementation

## Plan Steps (Approved by User - 10min lock timeout, frontend confirm step)

**✅ Step 0: Create this TODO.md** [Completed]

**✅ Step 1: Update reservations.service.ts**\n- Extend lockExpiry to 10min (600000ms).\n- Ensure cleanup logic if needed.\n\n**✅ Step 2: Fix app/api/reservations/lock/route.ts**\n- Remove mock, implement real lockSeats() using direct DB update.\n- Connect DB, return lockExpiry.\n\n**⏳ Step 3: Update app/api/reservations/route.ts**
- Remove mock, implement real lockSeats() using service or direct.
- Connect DB, use connectToDatabase().

**⏳ Step 3: Update app/api/reservations/route.ts**
- Use ReservationsService.createReservation() with transaction + lock verification.
- Fail if seats not locked by user or expired.

**✅ Step 4: Add cleanup endpoint app/api/seats/cleanup/route.ts**\n- Release expired locks: status='locked' && lockExpiry < now → 'available', clear fields.\n- Update event.availableSeats.\n\n**✅ Step 5: Enhance app/api/events/[eventId]/seats/route.ts**\n- Call cleanup on fetch.\n- Filter out 'reserved' seats (locked shown but frontend disables).\n\n**⏳ Step 6: Update Frontend app/page.tsx**

**⏳ Step 5: Enhance app/api/events/[eventId]/seats/route.ts**
- Filter or flag locked seats as unavailable in GET.
- Call cleanup before return.

**⏳ Step 6: Update Frontend app/page.tsx**
- Split reservation: First lockSeats → show "Confirm & Pay" button.
- On confirm: call /reservations (now verifies).
- Poll seats every 30s, release selection if unlocked.
- Visual: locked=red/unavailable.

**⏳ Step 7: Test Multi-user**
- Tab1: Lock seats → Tab2 can't reserve.
- Wait 10min → auto release.
- Confirm → permanent.

**⏳ Step 8: Final cleanup & attempt_completion**

**Current Progress:** Ready for Step 1 edits.

