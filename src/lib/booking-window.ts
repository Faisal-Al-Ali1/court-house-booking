import { EVENT_CONFIG } from "../core/config/event.ts";
import { eventInstant, parseClock } from "./event-time.ts";

export function bookingClosesAtUtc(): Date {
  const [date, clock] = EVENT_CONFIG.bookingClosesAt.split("T");
  return eventInstant(date, parseClock(clock));
}

export function isBookingClosed(now: Date): boolean {
  return now.getTime() >= bookingClosesAtUtc().getTime();
}
