import { EVENT_CONFIG } from "../core/config/event.ts";
import { eventInstant } from "./event-time.ts";

export const BOOKED_COOKIE = "booking-ref";

const MINUTES_PER_DAY = 24 * 60;

export function bookedCookieExpiry(): Date {
  const lastDate = EVENT_CONFIG.dates[EVENT_CONFIG.dates.length - 1];
  return eventInstant(lastDate, MINUTES_PER_DAY);
}
