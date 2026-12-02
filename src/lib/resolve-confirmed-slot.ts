import type { Booking } from "../repositories/bookings/types.ts";

type ActiveBookingView = Pick<Booking, "slotId" | "email" | "cancelledAt">;

export type ResolveConfirmedSlotInput = {
  booked: string | undefined;
  cookieEmail: string | undefined;
  activeBookings: readonly ActiveBookingView[];
};

export type ResolveHeldSlotInput = {
  cookieEmail: string | undefined;
  activeBookings: readonly ActiveBookingView[];
};

function normaliseEmail(email: string): string {
  return email.trim().toLowerCase();
}

export function resolveConfirmedSlot({
  booked,
  cookieEmail,
  activeBookings,
}: ResolveConfirmedSlotInput): string | null {
  if (!booked || !cookieEmail) {
    return null;
  }
  const email = normaliseEmail(cookieEmail);
  const live = activeBookings.some(
    (booking) =>
      booking.cancelledAt === null &&
      booking.email === email &&
      booking.slotId === booked,
  );
  return live ? booked : null;
}

export function resolveHeldSlot({
  cookieEmail,
  activeBookings,
}: ResolveHeldSlotInput): string | null {
  if (!cookieEmail) {
    return null;
  }
  const email = normaliseEmail(cookieEmail);
  const held = activeBookings.find(
    (booking) => booking.cancelledAt === null && booking.email === email,
  );
  return held ? held.slotId : null;
}
