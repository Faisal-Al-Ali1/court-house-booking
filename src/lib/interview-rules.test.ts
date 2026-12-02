import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { INTERVIEW_RULE_KEYS } from "./interview-rules.ts";

type ConfirmationCopy = {
  confirmation: {
    rulesTitle?: unknown;
    rules?: Record<string, unknown>;
  };
};

function load(locale: "en" | "ar"): ConfirmationCopy {
  const path = new URL(`../../messages/${locale}.json`, import.meta.url);
  return JSON.parse(readFileSync(path, "utf8")) as ConfirmationCopy;
}

test("the rules come in their fixed order and cannot be reordered at run time", () => {
  assert.deepEqual([...INTERVIEW_RULE_KEYS], ["camera", "microphone", "attire", "connection"]);
  assert.ok(Object.isFrozen(INTERVIEW_RULE_KEYS));
});

for (const locale of ["en", "ar"] as const) {
  test(`${locale}: every rule has copy and there is no rule without a key`, () => {
    const { confirmation } = load(locale);
    const rules = confirmation.rules ?? {};
    for (const key of INTERVIEW_RULE_KEYS) {
      const text = rules[key];
      assert.ok(typeof text === "string" && text.trim().length > 0, `${locale} confirmation.rules.${key}`);
    }
    assert.deepEqual(Object.keys(rules).sort(), [...INTERVIEW_RULE_KEYS].sort());
  });

  test(`${locale}: the rules have a title`, () => {
    const title = load(locale).confirmation.rulesTitle;
    assert.ok(typeof title === "string" && title.trim().length > 0, `${locale} confirmation.rulesTitle`);
  });
}
