import { test } from "node:test";
import assert from "node:assert/strict";
import { eventInstant, parseClock } from "./event-time.ts";

test("a clock string becomes minutes since midnight", () => {
  assert.equal(parseClock("18:00"), 1080);
  assert.equal(parseClock("09:05"), 545);
});

test("an Amman wall-clock time becomes a UTC instant three hours earlier", () => {
  assert.equal(eventInstant("2026-12-08", 1080).toISOString(), "2026-12-08T15:00:00.000Z");
  assert.equal(eventInstant("2026-12-10", 1440).toISOString(), "2026-12-10T21:00:00.000Z");
  assert.equal(eventInstant("2026-12-06", 120).toISOString(), "2026-12-05T23:00:00.000Z");
});
