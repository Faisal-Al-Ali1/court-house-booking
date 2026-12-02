import { test } from "node:test";
import assert from "node:assert/strict";
import { resolveScreen } from "./booking-screen.ts";

test("a booked visitor always sees their confirmation", () => {
  for (const closed of [true, false]) {
    for (const everyUnavailable of [true, false]) {
      assert.equal(resolveScreen({ booked: true, closed, everyUnavailable }), "confirmation");
    }
  }
});

test("closed wins over fully booked", () => {
  assert.equal(resolveScreen({ booked: false, closed: true, everyUnavailable: true }), "closed");
  assert.equal(resolveScreen({ booked: false, closed: true, everyUnavailable: false }), "closed");
});

test("otherwise a full schedule shows the full panel and an open one shows the form", () => {
  assert.equal(resolveScreen({ booked: false, closed: false, everyUnavailable: true }), "full");
  assert.equal(resolveScreen({ booked: false, closed: false, everyUnavailable: false }), "form");
});
