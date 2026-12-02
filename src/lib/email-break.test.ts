import { test } from "node:test";
import assert from "node:assert/strict";
import { emailBreakParts } from "./email-break.ts";

test("an address splits before its @ so it can wrap as local part and domain", () => {
  assert.deepEqual(emailBreakParts("test.two@example.com"), {
    local: "test.two",
    domain: "@example.com",
  });
});

test("an address without an @ is all local part with an empty domain part", () => {
  assert.deepEqual(emailBreakParts("not-an-address"), {
    local: "not-an-address",
    domain: "",
  });
});

test("nothing is lost or reordered", () => {
  for (const address of [
    "a.very.long.local.part@example.com",
    "@example.com",
    "name@",
    "",
    "odd@local@example.com",
  ]) {
    const { local, domain } = emailBreakParts(address);
    assert.equal(local + domain, address);
    assert.ok(domain === "" || domain.startsWith("@"));
  }
});

test("the break goes before the last @, so the domain part is a whole domain", () => {
  assert.deepEqual(emailBreakParts("odd@local@example.com"), {
    local: "odd@local",
    domain: "@example.com",
  });
});
