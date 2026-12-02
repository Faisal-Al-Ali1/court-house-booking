import { test } from "node:test";
import assert from "node:assert/strict";
import { EVENT_CONFIG } from "../core/config/event.ts";
import {
  eventDates,
  generateSlots,
  isSlotPast,
  isValidSlotId,
  slotStartUtc,
} from "./slots.ts";

test("generates exactly 18 slots, six on each date", () => {
  const slots = generateSlots();
  assert.equal(slots.length, 18);
  assert.deepEqual(eventDates(), ["2026-12-08", "2026-12-09", "2026-12-10"]);
  for (const date of eventDates()) {
    assert.deepEqual(
      slots.filter((slot) => slot.date === date).map((slot) => slot.id),
      ["18:00", "18:30", "19:00", "19:30", "20:00", "20:30"].map((clock) => `${date}T${clock}`),
    );
  }
});

test("slots are chronological and sorting by id gives the same order", () => {
  const ids = generateSlots().map((slot) => slot.id);
  assert.deepEqual([...ids].sort(), ids);
  const starts = generateSlots().map((slot) => slotStartUtc(slot).getTime());
  assert.deepEqual([...starts].sort((a, b) => a - b), starts);
});

test("the same clock time on another evening is a different slot a day later", () => {
  const first = generateSlots().find((slot) => slot.id === "2026-12-08T18:00");
  const second = generateSlots().find((slot) => slot.id === "2026-12-09T18:00");
  assert.ok(first && second);
  assert.equal(slotStartUtc(second).getTime() - slotStartUtc(first).getTime(), 86_400_000);
  assert.ok(isSlotPast(first, slotStartUtc(first)));
  assert.ok(!isSlotPast(second, slotStartUtc(first)));
});

test("start times convert to UTC at a fixed +03:00", () => {
  const slots = generateSlots();
  assert.equal(slotStartUtc(slots[0]).toISOString(), "2026-12-08T15:00:00.000Z");
  assert.equal(slotStartUtc(slots[17]).toISOString(), "2026-12-10T17:30:00.000Z");
});

test("slot ids round-trip through validation", () => {
  assert.ok(isValidSlotId("2026-12-09T20:30"));
  for (const id of ["2026-12-08T21:00", "2026-12-08T18:15", "2026-12-07T18:00", "2026-11-28T10:00", "nonsense"]) {
    assert.ok(!isValidSlotId(id), id);
  }
});

test("every interview finishes inside the evening window", () => {
  for (const slot of generateSlots()) {
    assert.ok(slot.startMinutes >= 18 * 60);
    assert.ok(slot.startMinutes + EVENT_CONFIG.interviewMinutes <= 21 * 60);
  }
});

test("a slot starting exactly now counts as past", () => {
  const [first] = generateSlots();
  assert.ok(isSlotPast(first, slotStartUtc(first)));
  assert.ok(!isSlotPast(first, new Date(slotStartUtc(first).getTime() - 1)));
});
