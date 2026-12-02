import { EVENT_CONFIG } from "../core/config/event.ts";

export const MINUTES_PER_HOUR = 60;
const MS_PER_MINUTE = 60_000;

export function parseClock(clock: string): number {
  const [hours, minutes] = clock.split(":").map(Number);
  return hours * MINUTES_PER_HOUR + minutes;
}

export function eventInstant(date: string, minutesOfDay: number): Date {
  const [year, month, day] = date.split("-").map(Number);
  const utcMinutes = minutesOfDay - EVENT_CONFIG.utcOffsetMinutes;
  return new Date(Date.UTC(year, month - 1, day) + utcMinutes * MS_PER_MINUTE);
}
