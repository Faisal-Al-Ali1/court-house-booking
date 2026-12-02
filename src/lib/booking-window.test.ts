import { test } from "node:test";
import assert from "node:assert/strict";
import { bookingClosesAtUtc, isBookingClosed } from "./booking-window.ts";

test("booking closes at 9:00 AM Amman on Sunday 6 December", () => {
  assert.equal(bookingClosesAtUtc().toISOString(), "2026-12-06T06:00:00.000Z");
});

test("booking is open until the closing instant and closed from it onwards", () => {
  assert.equal(isBookingClosed(new Date("2026-12-03T10:00:00.000Z")), false);
  assert.equal(isBookingClosed(new Date("2026-12-06T05:59:59.999Z")), false);
  assert.equal(isBookingClosed(new Date("2026-12-06T06:00:00.000Z")), true);
  assert.equal(isBookingClosed(new Date("2026-12-08T15:00:00.000Z")), true);
});
