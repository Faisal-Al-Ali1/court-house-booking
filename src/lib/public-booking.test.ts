import { test } from "node:test";
import assert from "node:assert/strict";
import { createPublicBooking } from "./public-booking.ts";
import { errorCodeOf } from "../core/types/results/failures.ts";
import { isFailure, type Result } from "../core/types/results/results.ts";
import type { Booking, SlotClaim } from "../repositories/bookings/types.ts";

const NOW = new Date("2026-12-03T10:00:00.000Z");
const BOOKING: Booking = {
  slotId: "2026-12-08T18:00",
  name: "Applicant",
  email: "applicant@example.com",
  phone: "0790000000",
  locale: "ar",
  createdAt: NOW,
  cancelledAt: null,
  attendance: null,
};

function makeRepo() {
  const calls: Booking[] = [];
  const repo = {
    async create(booking: Booking): Promise<Result<SlotClaim>> {
      calls.push(booking);
      return { type: "success", data: "created" };
    },
  };
  return { calls, repo };
}

test("a closed portal refuses with the closed code and writes nothing", async () => {
  const { calls, repo } = makeRepo();
  const result = await createPublicBooking(BOOKING, { now: () => NOW, isClosed: () => true, repo });
  assert.equal(result.type, "failure");
  assert.ok(isFailure(result));
  assert.equal(errorCodeOf(result.failure), "booking-closed");
  assert.equal(calls.length, 0);
});

test("an open portal passes the booking to the repository and returns its answer", async () => {
  const { calls, repo } = makeRepo();
  const result = await createPublicBooking(BOOKING, { now: () => NOW, isClosed: () => false, repo });
  assert.deepEqual(result, { type: "success", data: "created" });
  assert.deepEqual(calls, [BOOKING]);
});

test("the clock handed to the closing check is the injected one", async () => {
  const { repo } = makeRepo();
  const seen: Date[] = [];
  await createPublicBooking(BOOKING, { now: () => NOW, isClosed: (now) => (seen.push(now), false), repo });
  assert.deepEqual(seen, [NOW]);
});
