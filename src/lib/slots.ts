import { EVENT_CONFIG, type EventDate } from "../core/config/event.ts";
import { eventInstant, parseClock } from "./event-time.ts";

export type Slot = { id: string; date: EventDate; startMinutes: number };

const MINUTES_PER_HOUR = 60;

function formatClock(totalMinutes: number): string {
  const hours = Math.floor(totalMinutes / MINUTES_PER_HOUR);
  const minutes = totalMinutes % MINUTES_PER_HOUR;
  return `${String(hours).padStart(2, "0")}:${String(minutes).padStart(2, "0")}`;
}

function buildSlots(): readonly Slot[] {
  const step = EVENT_CONFIG.interviewMinutes + EVENT_CONFIG.gapMinutes;
  const slots: Slot[] = [];
  for (const date of EVENT_CONFIG.dates) {
    for (const [windowStart, windowEnd] of EVENT_CONFIG.windows) {
      const end = parseClock(windowEnd);
      for (
        let start = parseClock(windowStart);
        start + EVENT_CONFIG.interviewMinutes <= end;
        start += step
      ) {
        slots.push(
          Object.freeze({
            id: `${date}T${formatClock(start)}`,
            date,
            startMinutes: start,
          }),
        );
      }
    }
  }
  return Object.freeze(slots);
}

export type SlotWindow = { startMinutes: number; endMinutes: number };

const WINDOWS: readonly SlotWindow[] = Object.freeze(
  EVENT_CONFIG.windows.map(([windowStart, windowEnd]) =>
    Object.freeze({
      startMinutes: parseClock(windowStart),
      endMinutes: parseClock(windowEnd),
    }),
  ),
);

const SLOTS = buildSlots();
const SLOT_IDS: ReadonlySet<string> = new Set(SLOTS.map((slot) => slot.id));

export function generateSlots(): readonly Slot[] {
  return SLOTS;
}

export function eventDates(): readonly EventDate[] {
  return EVENT_CONFIG.dates;
}

export function slotWindows(): readonly SlotWindow[] {
  return WINDOWS;
}

export function isValidSlotId(id: string): boolean {
  return SLOT_IDS.has(id);
}

export function slotStartUtc(slot: Slot): Date {
  return eventInstant(slot.date, slot.startMinutes);
}

export function isSlotPast(slot: Slot, now: Date): boolean {
  return slotStartUtc(slot).getTime() <= now.getTime();
}
