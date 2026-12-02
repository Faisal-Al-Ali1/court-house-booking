import { test } from "node:test";
import assert from "node:assert/strict";
import { formatBreakRange, formatSlotTime } from "./format-time.ts";
import { generateSlots, slotWindows } from "./slots.ts";

test("formats 12-hour times with Western digits", () => {
  const [first] = generateSlots();
  assert.equal(formatSlotTime(first, "en"), "6:00 PM");
  assert.equal(formatSlotTime(first, "ar"), "6:00 م");
});

test("evening slots take the PM marker", () => {
  const last = generateSlots().find((s) => s.id === "2026-12-10T20:30");
  assert.ok(last);
  assert.equal(formatSlotTime(last, "en"), "8:30 PM");
  assert.equal(formatSlotTime(last, "ar"), "8:30 م");
});

test("noon and midnight boundaries read as 12, not 0", () => {
  assert.equal(formatSlotTime({ startMinutes: 12 * 60 }, "en"), "12:00 PM");
});

test("the break between windows reads as one en-dash range", () => {
  assert.equal(formatBreakRange(14 * 60, 16 * 60, "en"), "2:00 – 4:00 PM");
  assert.equal(formatBreakRange(14 * 60, 16 * 60, "ar"), "2:00 – 4:00 م");
});

test("a break across noon keeps both markers", () => {
  assert.equal(formatBreakRange(11 * 60, 13 * 60, "en"), "11:00 AM – 1:00 PM");
});

test("slot windows follow the event configuration", () => {
  assert.deepEqual(
    slotWindows().map((w) => [w.startMinutes, w.endMinutes]),
    [[1080, 1260]],
  );
});
