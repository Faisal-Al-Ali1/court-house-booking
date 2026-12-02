import { test } from "node:test";
import assert from "node:assert/strict";
import { bookedCookieExpiry } from "./booked-cookie.ts";

test("the booking cookie lasts until the end of the last interview day in Amman", () => {
  assert.equal(bookedCookieExpiry().toISOString(), "2026-12-10T21:00:00.000Z");
});
