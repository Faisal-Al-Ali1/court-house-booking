import { test } from "node:test";
import assert from "node:assert/strict";
import { meetUrlForConfirmed, readMeetUrl } from "./meet-url.ts";

const MEET = "https://meet.google.com/abc-defg-hij";

function capture<T>(run: () => T) {
  const lines: string[] = [];
  const original = console.error;
  console.error = (...args: unknown[]) => {
    lines.push(JSON.stringify(args));
  };
  try {
    const result = run();
    return { result, lines };
  } finally {
    console.error = original;
  }
}

test("a clean link is returned, trimmed, and nothing is logged", () => {
  const { result, lines } = capture(() => [
    readMeetUrl({ MEET_URL: MEET }),
    readMeetUrl({ MEET_URL: `  ${MEET}\n` }),
  ]);
  assert.deepEqual(result, [MEET, MEET]);
  assert.equal(lines.length, 0);
});

test("anything that is not a clean http(s) URL counts as missing", () => {
  for (const value of [
    undefined,
    "",
    "   ",
    "meet.google.com/abc-defg-hij",
    "TODO",
    "https://meet.google.com/abc defg",
  ]) {
    const { result } = capture(() => readMeetUrl({ MEET_URL: value }));
    assert.equal(result, null, String(value));
  }
});

test("a missing link logs one fixed line that carries no value", () => {
  const { lines } = capture(() =>
    readMeetUrl({ MEET_URL: "not-a-link-but-secret" }),
  );
  assert.deepEqual(lines, ['["meet link not configured"]']);
});

test("no confirmed slot: the reader is not called and the result is null", () => {
  let calls = 0;
  const read = () => {
    calls += 1;
    return MEET;
  };
  assert.equal(meetUrlForConfirmed(null, read), null);
  assert.equal(calls, 0);
});

test("a confirmed slot returns what the reader returns", () => {
  assert.equal(meetUrlForConfirmed("2026-12-08T18:00", () => MEET), MEET);
  assert.equal(meetUrlForConfirmed("2026-12-08T18:00", () => null), null);
});
