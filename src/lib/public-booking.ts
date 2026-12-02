import type { BookingsRepo } from "../repositories/bookings/bookings_repo.ts";
import {
  BOOKING_ERROR_CODES,
  type Booking,
  type SlotClaim,
} from "../repositories/bookings/types.ts";
import type { Result } from "../core/types/results/results.ts";

export type PublicBookingDeps = {
  now: () => Date;
  isClosed: (now: Date) => boolean;
  repo: Pick<BookingsRepo, "create">;
};

export async function createPublicBooking(
  booking: Booking,
  deps: PublicBookingDeps,
): Promise<Result<SlotClaim>> {
  if (deps.isClosed(deps.now())) {
    return {
      type: "failure",
      failure: {
        type: "server",
        code: BOOKING_ERROR_CODES.closed,
        message: "Booking is closed",
      },
    };
  }
  return deps.repo.create(booking);
}
