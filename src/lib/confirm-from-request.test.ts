import { test } from "node:test";
import assert from "node:assert/strict";
import { confirmFromRequest, confirmedSlotForPage } from "./confirm-from-request.ts";
import { isValidSlotId } from "./slots.ts";
import { signRef } from "./signed-ref.ts";
import type { Result } from "../core/types/results/results.ts";
import type { Booking } from "../repositories/bookings/types.ts";

const SECRET = "test-secret";
const SLOT = "2026-12-09T18:00";
const booking: Booking = {
  slotId: SLOT,
  name: "A",
  email: "a@example.com",
  phone: "0790000000",
  locale: "en",
  createdAt: new Date(),
  cancelledAt: null,
  attendance: null,
};

function loader(result: Result<Booking[]>) {
  const calls = { count: 0 };
  return {
    calls,
    loadActive: async () => {
      calls.count += 1;
      return result;
    },
  };
}

const ok: Result<Booking[]> = { type: "success", data: [booking] };
const getSecret = () => SECRET;

test("a signed cookie and matching slot confirm", async () => {
  const { loadActive } = loader(ok);
  assert.equal(
    await confirmFromRequest({ booked: SLOT, cookie: signRef("a@example.com", SECRET), getSecret, loadActive }),
    SLOT,
  );
});

test("a hand-set unsigned or tampered cookie confirms nothing and never reads the database", async () => {
  const { loadActive, calls } = loader(ok);
  for (const cookie of ["a@example.com", signRef("a@example.com", "other"), "x.y"]) {
    assert.equal(await confirmFromRequest({ booked: SLOT, cookie, getSecret, loadActive }), null);
  }
  assert.equal(calls.count, 0);
});

test("a repeated booked parameter arrives as an array and confirms nothing", async () => {
  const { loadActive, calls } = loader(ok);
  assert.equal(
    await confirmFromRequest({ booked: [SLOT, SLOT], cookie: signRef("a@example.com", SECRET), getSecret, loadActive }),
    null,
  );
  assert.equal(calls.count, 0);
});

test("a listActive failure confirms nothing", async () => {
  const failed: Result<Booking[]> = {
    type: "failure",
    failure: { code: "database-error" } as Extract<Result<Booking[]>, { type: "failure" }>["failure"],
  };
  const { loadActive } = loader(failed);
  assert.equal(
    await confirmFromRequest({ booked: SLOT, cookie: signRef("a@example.com", SECRET), getSecret, loadActive }),
    null,
  );
});

test("a missing secret logs loudly and confirms nothing instead of throwing", async () => {
  const { loadActive, calls } = loader(ok);
  const logged: unknown[][] = [];
  const original = console.error;
  console.error = (...args: unknown[]) => {
    logged.push(args);
  };
  try {
    const result = await confirmFromRequest({
      booked: SLOT,
      cookie: signRef("a@example.com", SECRET),
      getSecret: () => {
        throw new Error("SESSION_SECRET is not set");
      },
      loadActive,
    });
    assert.equal(result, null);
  } finally {
    console.error = original;
  }
  assert.equal(calls.count, 0);
  assert.equal(logged.length, 1);
  assert.match(String(logged[0][0]), /session secret unusable/);
  assert.deepEqual(logged[0][1], { name: "Error" });
  assert.ok(!JSON.stringify(logged[0]).includes("is not set"));
});

test("no cookie means the secret is never needed", async () => {
  const { loadActive } = loader(ok);
  assert.equal(
    await confirmFromRequest({
      booked: SLOT,
      cookie: undefined,
      getSecret: () => {
        throw new Error("must not be called");
      },
      loadActive,
    }),
    null,
  );
});

const signed = () => signRef("a@example.com", SECRET);
const page = { getSecret, isValidSlotId };

test("closed: a valid cookie and a live booking confirm on the plain link", async () => {
  const { loadActive } = loader(ok);
  assert.equal(
    await confirmedSlotForPage({ ...page, booked: undefined, cookie: signed(), closed: true, loadActive }),
    SLOT,
  );
});

test("closed: a cancelled booking confirms nothing", async () => {
  const { loadActive } = loader({ type: "success", data: [{ ...booking, cancelledAt: new Date() }] });
  assert.equal(
    await confirmedSlotForPage({ ...page, booked: undefined, cookie: signed(), closed: true, loadActive }),
    null,
  );
});

test("closed: a tampered cookie confirms nothing and never reads the database", async () => {
  const { loadActive, calls } = loader(ok);
  for (const cookie of ["a@example.com", signRef("a@example.com", "other"), "x.y"]) {
    assert.equal(
      await confirmedSlotForPage({ ...page, booked: undefined, cookie, closed: true, loadActive }),
      null,
    );
  }
  assert.equal(calls.count, 0);
});

test("closed: no cookie confirms nothing and never reads the database", async () => {
  const { loadActive, calls } = loader(ok);
  assert.equal(
    await confirmedSlotForPage({ ...page, booked: undefined, cookie: undefined, closed: true, loadActive }),
    null,
  );
  assert.equal(calls.count, 0);
});

test("closed: a live booking whose slot is not a current slot confirms nothing", async () => {
  const { loadActive } = loader({ type: "success", data: [{ ...booking, slotId: "2026-11-28T11:20" }] });
  assert.equal(
    await confirmedSlotForPage({ ...page, booked: undefined, cookie: signed(), closed: true, loadActive }),
    null,
  );
});

test("open: a valid cookie without the booked parameter confirms nothing, so the form stays reachable", async () => {
  const { loadActive, calls } = loader(ok);
  assert.equal(
    await confirmedSlotForPage({ ...page, booked: undefined, cookie: signed(), closed: false, loadActive }),
    null,
  );
  assert.equal(calls.count, 0);
});

test("open: a matching booked parameter confirms as before", async () => {
  const { loadActive, calls } = loader(ok);
  assert.equal(
    await confirmedSlotForPage({ ...page, booked: SLOT, cookie: signed(), closed: false, loadActive }),
    SLOT,
  );
  assert.equal(calls.count, 1);
});

test("closed: a matching booked parameter confirms with one read of the database", async () => {
  const { loadActive, calls } = loader(ok);
  assert.equal(
    await confirmedSlotForPage({ ...page, booked: SLOT, cookie: signed(), closed: true, loadActive }),
    SLOT,
  );
  assert.equal(calls.count, 1);
});

const RETIRED_SLOT = "2026-11-28T11:20";

for (const closed of [false, true]) {
  test(`${closed ? "closed" : "open"}: a booked parameter naming a live booking whose slot is not a current slot confirms nothing`, async () => {
    const { loadActive } = loader({ type: "success", data: [{ ...booking, slotId: RETIRED_SLOT }] });
    assert.equal(
      await confirmedSlotForPage({ ...page, booked: RETIRED_SLOT, cookie: signed(), closed, loadActive }),
      null,
    );
  });
}

test("open: a repeated booked parameter confirms nothing", async () => {
  const { loadActive } = loader(ok);
  assert.equal(
    await confirmedSlotForPage({ ...page, booked: [SLOT, SLOT], cookie: signed(), closed: false, loadActive }),
    null,
  );
});

test("closed: a repeated booked parameter shows the cookie holder's own slot", async () => {
  const { loadActive } = loader(ok);
  assert.equal(
    await confirmedSlotForPage({ ...page, booked: [SLOT, SLOT], cookie: signed(), closed: true, loadActive }),
    SLOT,
  );
});

test("closed: a booked parameter naming another person's slot shows the cookie holder's own slot, never the named one", async () => {
  const OTHER_SLOT = "2026-12-10T18:00";
  const other: Booking = { ...booking, slotId: OTHER_SLOT, email: "b@example.com" };
  const { loadActive } = loader({ type: "success", data: [other, booking] });
  assert.equal(
    await confirmedSlotForPage({ ...page, booked: OTHER_SLOT, cookie: signed(), closed: true, loadActive }),
    SLOT,
  );
});
