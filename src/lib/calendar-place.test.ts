import { test } from "node:test";
import assert from "node:assert/strict";
import { calendarPlace } from "./calendar-place.ts";

const MEET = "https://meet.google.com/abc-defg-hij";

const t = (key: string, values?: Record<string, string | number>) =>
  values ? `${key}|${values.url}` : key;

test("with a link, the location is the link and the description says how to join", () => {
  assert.deepEqual(calendarPlace(t, MEET), {
    location: MEET,
    description: `confirmation.calendarJoin|${MEET}`,
  });
});

test("without a link, the location is the fallback wording and there is no description", () => {
  assert.deepEqual(calendarPlace(t, null), {
    location: "confirmation.calendarLocation",
    description: undefined,
  });
});
