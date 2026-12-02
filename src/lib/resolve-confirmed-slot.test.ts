import { test } from "node:test";
import assert from "node:assert/strict";
import { resolveConfirmedSlot, resolveHeldSlot } from "./resolve-confirmed-slot.ts";

const SLOT = "2026-12-09T18:00";
const live = { slotId: SLOT, email: "a@example.com", cancelledAt: null };

test("a live booking matching cookie and slot is confirmed", () => {
  assert.equal(
    resolveConfirmedSlot({ booked: SLOT, cookieEmail: "a@example.com", activeBookings: [live] }),
    SLOT,
  );
});

test("a cookie email with other case or surrounding whitespace still matches", () => {
  for (const cookieEmail of ["A@Example.com", "  a@example.com  ", " A@EXAMPLE.COM\n"]) {
    assert.equal(
      resolveConfirmedSlot({ booked: SLOT, cookieEmail, activeBookings: [live] }),
      SLOT,
    );
  }
});

test("the cookie email is compared case-insensitively", () => {
  assert.equal(
    resolveConfirmedSlot({ booked: SLOT, cookieEmail: "A@Example.com", activeBookings: [live] }),
    SLOT,
  );
});

test("a missing cookie or parameter confirms nothing", () => {
  assert.equal(resolveConfirmedSlot({ booked: SLOT, cookieEmail: undefined, activeBookings: [live] }), null);
  assert.equal(resolveConfirmedSlot({ booked: undefined, cookieEmail: "a@example.com", activeBookings: [live] }), null);
});

test("a cancelled booking confirms nothing", () => {
  const cancelled = { ...live, cancelledAt: new Date() };
  assert.equal(
    resolveConfirmedSlot({ booked: SLOT, cookieEmail: "a@example.com", activeBookings: [cancelled] }),
    null,
  );
});

test("a slot rebooked by someone else confirms nothing for the old holder", () => {
  const other = { slotId: SLOT, email: "b@example.com", cancelledAt: null };
  assert.equal(
    resolveConfirmedSlot({ booked: SLOT, cookieEmail: "a@example.com", activeBookings: [other] }),
    null,
  );
});

test("a forged slot the cookie holder does not hold confirms nothing", () => {
  assert.equal(
    resolveConfirmedSlot({ booked: "2026-12-09T19:00", cookieEmail: "a@example.com", activeBookings: [live] }),
    null,
  );
});

test("held slot: a live booking for the cookie's email gives its slot", () => {
  assert.equal(resolveHeldSlot({ cookieEmail: "a@example.com", activeBookings: [live] }), SLOT);
});

test("held slot: a cancelled booking gives nothing", () => {
  const cancelled = { ...live, cancelledAt: new Date() };
  assert.equal(resolveHeldSlot({ cookieEmail: "a@example.com", activeBookings: [cancelled] }), null);
});

test("held slot: another person's booking gives nothing", () => {
  const other = { slotId: SLOT, email: "b@example.com", cancelledAt: null };
  assert.equal(resolveHeldSlot({ cookieEmail: "a@example.com", activeBookings: [other] }), null);
});

test("held slot: case and surrounding spaces in the cookie email do not matter", () => {
  for (const cookieEmail of ["A@Example.com", "  a@example.com  ", " A@EXAMPLE.COM\n"]) {
    assert.equal(resolveHeldSlot({ cookieEmail, activeBookings: [live] }), SLOT);
  }
});

test("held slot: no cookie email gives nothing", () => {
  assert.equal(resolveHeldSlot({ cookieEmail: undefined, activeBookings: [live] }), null);
  assert.equal(resolveHeldSlot({ cookieEmail: "", activeBookings: [live] }), null);
});
