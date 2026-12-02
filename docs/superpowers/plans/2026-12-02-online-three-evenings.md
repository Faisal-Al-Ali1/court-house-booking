# Three Online Evenings Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Turn the one-day, in-person booking portal into one that books eighteen online slots across 8, 9 and 10 December 2026, hands a Google Meet link to booked applicants only, and stops taking bookings at 9:00 AM Amman time on Sunday 6 December.

**Architecture:** The event config holds a list of dates; slots are still derived from it and never stored, and each slot now carries its date. The Meet link is a server-side environment variable read lazily through one function. Closing is a pure clock check applied in the public booking path only. Dates are worded per date in the message files and tied to the config by a test.

**Tech Stack:** Next.js 16.3.3 App Router, React 19, TypeScript 5, Tailwind v4, next-intl 4.14, MongoDB driver 7, Resend, `node --test` running TypeScript directly.

**Spec:** `docs/superpowers/specs/2026-12-02-online-three-evenings-design.md`

**Project directory:** `C:\Users\user\Desktop\Projects\court-house-booking`

## Global Constraints

- Read `CLAUDE.md` before Task 1. Its rules apply to every task.
- Read the relevant guide in `node_modules/next/dist/docs/` before changing App Router code.
- **No code comments. No `any`, no `@ts-ignore`.** Logical properties only (`ms-`, `pe-`, `start-`), never `ml-`, `pr-`, `left-`.
- Anything `node --test` can reach (`src/lib`, `src/repositories`, `src/core/services`, and what they import) uses relative imports with an explicit `.ts` extension. `@/` is for components, routes and actions only.
- `process.env` is read inside a function at request time, never at module load.
- Applicant-facing text lives in `messages/ar.json` and `messages/en.json`. Both files must keep exactly the same keys and the same `<n>`, `<who>`, `<call>` and `<mail>` tags per string.
- The Meet link, and an applicant's name, email or phone, never appear in a log line, an error, or a URL of the portal.
- Bidi marks appear in source only as escapes; `npm test` enforces it.
- On an Arabic page every Latin or digit run sits inside `LtrRun` or `RichText`. A date label is never interpolated into a `t.rich` sentence: it is rendered as its own `<RichText>` element beside the sentence.
- Exact values: dates `2026-12-08`, `2026-12-09`, `2026-12-10`; window `18:00` to `21:00`; interview 15 minutes, gap 15 minutes; closing `2026-12-06T09:00` Amman, which is `2026-12-06T06:00:00.000Z`; deletion date 17 December 2026; environment variable `MEET_URL`.
- The two partial unique indexes and `bookings_impl.ts` are not changed.
- Work on a new branch, `change/online-evenings`, created from `main` before Task 1. Commit after each task. Do not push, deploy or touch any database; those are the launch steps at the end and need the user.
- Every commit message ends with the line `Co-Authored-By: Claude Fable 5.2 <noreply@anthropic.com>`.

## Review Focus

Conditions the spec implies and a person will actually hit. Each has a test in the task named.

1. An applicant submits from a tab left open across the closing time, or at the closing instant itself: refused with the "booking is closed" message, not a generic error, and nothing is written. (Task 2)
2. `MEET_URL` is pasted with a trailing newline, without `https://`, or with a space in it: whitespace is trimmed; anything that is not a clean `http(s)` URL counts as missing and the fallback sentence is shown, never a broken link. (Task 3)
3. An Arabic-language applicant's email: the link arrives intact in both the HTML and plain-text parts, with no direction mark inside it, and the date's digits are isolated. (Task 4)
4. A booked applicant returns after booking has closed, or after every slot is taken: they still get their confirmation, not the closed or fully-booked panel. (Task 5)
5. Two slots at the same clock time on different evenings: different ids, 24 hours apart, and the first passing does not mark the second as passed. (Task 1)

---

### Task 1: The event model across three dates

**Files:**
- Modify: `src/core/config/event.ts`, `src/lib/slots.ts`, `src/lib/format-time.ts`, `src/lib/booked-cookie.ts`, `src/lib/csv.ts`, `src/app/[locale]/interviewer/api/export/route.ts`, `src/app/[locale]/page.tsx`, and the four interviewer files that build a throwaway slot for `formatSlotTime` (`page-client.tsx`, `components/schedule-table.tsx`, `components/walk-in-form.tsx`, `components/cancel-confirm.tsx`)
- Create: `src/lib/event-time.ts`, `src/lib/event-time.test.ts`, `src/lib/booked-cookie.test.ts`
- Test: `src/lib/slots.test.ts`, `src/lib/format-time.test.ts`, `src/lib/csv.test.ts`, and every test that names a `2026-11-28` slot id

**Interfaces:**
- Produces:
  - `EVENT_CONFIG` with `dates` (frozen tuple of the three dates, `as const`), `windows` (one frozen pair `["18:00", "21:00"]`), `interviewMinutes: 15`, `gapMinutes: 15`, `bookingClosesAt: "2026-12-06T09:00"`, and `timeZone`, `utcOffsetMinutes` unchanged. The `date` field is removed.
  - `export type EventDate = (typeof EVENT_CONFIG.dates)[number]` in `src/core/config/event.ts`
  - `src/lib/event-time.ts`: `parseClock(clock: string): number` (minutes since midnight) and `eventInstant(date: string, minutesOfDay: number): Date` (Amman wall clock to a UTC instant using `utcOffsetMinutes`)
  - `src/lib/slots.ts`: `type Slot = { id: string; date: EventDate; startMinutes: number }`, `eventDates(): readonly EventDate[]`; `generateSlots`, `isValidSlotId`, `slotStartUtc`, `isSlotPast` keep their signatures. `slotWindows` and `SlotWindow` stay for now; Task 6 removes them.
  - `formatSlotTime(slot: Pick<Slot, "startMinutes">, locale: Locale): string`. It only ever read `startMinutes`; narrowing the parameter lets callers format a time without inventing a date.
  - `bookedCookieExpiry(): Date` returns the end of the last date in Amman
  - `csvFileName(dates: readonly string[]): string` in `src/lib/csv.ts`

- [ ] **Step 1: Create the branch**

Run: `git checkout -b change/online-evenings`

- [ ] **Step 2: Write the failing tests**

`src/lib/event-time.test.ts`:

```ts
test("a clock string becomes minutes since midnight", () => {
  assert.equal(parseClock("18:00"), 1080);
  assert.equal(parseClock("09:05"), 545);
});

test("an Amman wall-clock time becomes a UTC instant three hours earlier", () => {
  assert.equal(eventInstant("2026-12-08", 1080).toISOString(), "2026-12-08T15:00:00.000Z");
  assert.equal(eventInstant("2026-12-10", 1440).toISOString(), "2026-12-10T21:00:00.000Z");
  assert.equal(eventInstant("2026-12-06", 120).toISOString(), "2026-12-05T23:00:00.000Z");
});
```

Replace the body of `src/lib/slots.test.ts` with tests asserting:

```ts
test("generates exactly 18 slots, six on each date", () => {
  const slots = generateSlots();
  assert.equal(slots.length, 18);
  assert.deepEqual(eventDates(), ["2026-12-08", "2026-12-09", "2026-12-10"]);
  for (const date of eventDates()) {
    assert.deepEqual(
      slots.filter((slot) => slot.date === date).map((slot) => slot.id),
      ["18:00", "18:30", "19:00", "19:30", "20:00", "20:30"].map((clock) => `${date}T${clock}`),
    );
  }
});

test("slots are chronological and sorting by id gives the same order", () => {
  const ids = generateSlots().map((slot) => slot.id);
  assert.deepEqual([...ids].sort(), ids);
  const starts = generateSlots().map((slot) => slotStartUtc(slot).getTime());
  assert.deepEqual([...starts].sort((a, b) => a - b), starts);
});

test("the same clock time on another evening is a different slot a day later", () => {
  const first = generateSlots().find((slot) => slot.id === "2026-12-08T18:00");
  const second = generateSlots().find((slot) => slot.id === "2026-12-09T18:00");
  assert.ok(first && second);
  assert.equal(slotStartUtc(second).getTime() - slotStartUtc(first).getTime(), 86_400_000);
  assert.ok(isSlotPast(first, slotStartUtc(first)));
  assert.ok(!isSlotPast(second, slotStartUtc(first)));
});

test("start times convert to UTC at a fixed +03:00", () => {
  const slots = generateSlots();
  assert.equal(slotStartUtc(slots[0]).toISOString(), "2026-12-08T15:00:00.000Z");
  assert.equal(slotStartUtc(slots[17]).toISOString(), "2026-12-10T17:30:00.000Z");
});

test("slot ids round-trip through validation", () => {
  assert.ok(isValidSlotId("2026-12-09T20:30"));
  for (const id of ["2026-12-08T21:00", "2026-12-08T18:15", "2026-12-07T18:00", "2026-11-28T10:00", "nonsense"]) {
    assert.ok(!isValidSlotId(id), id);
  }
});

test("every interview finishes inside the evening window", () => {
  for (const slot of generateSlots()) {
    assert.ok(slot.startMinutes >= 18 * 60);
    assert.ok(slot.startMinutes + EVENT_CONFIG.interviewMinutes <= 21 * 60);
  }
});
```

Keep the existing "a slot starting exactly now counts as past" test unchanged.

`src/lib/booked-cookie.test.ts`:

```ts
test("the booking cookie lasts until the end of the last interview day in Amman", () => {
  assert.equal(bookedCookieExpiry().toISOString(), "2026-12-10T21:00:00.000Z");
});
```

Add to `src/lib/csv.test.ts`:

```ts
test("the export file is named for the first and last date", () => {
  assert.equal(csvFileName(["2026-12-08", "2026-12-09", "2026-12-10"]), "interviews-2026-12-08-to-2026-12-10.csv");
  assert.equal(csvFileName(["2026-12-08"]), "interviews-2026-12-08.csv");
});
```

- [ ] **Step 3: Run them to see them fail**

Run: `node --test src/lib/event-time.test.ts src/lib/slots.test.ts src/lib/booked-cookie.test.ts src/lib/csv.test.ts`
Expected: FAIL (missing module `event-time.ts`, 30 slots instead of 18, missing `csvFileName`).

- [ ] **Step 4: Implement**

Change the config as listed under Interfaces. Write `event-time.ts`. In `slots.ts`, generate date by date in config order, use `parseClock` and `eventInstant` from `event-time.ts`, and make `slotStartUtc` use `slot.date`. `bookedCookieExpiry` is `eventInstant(lastDate, 24 * 60)`. The export route uses `csvFileName(EVENT_CONFIG.dates)`.

Keep the type check green: `page.tsx` adds `date: slot.date` to each slot view, and every place that passes `{ id, startMinutes }` to `formatSlotTime` (the four interviewer files and `formatBreakRange`) passes `{ startMinutes }` only. Nothing about what those screens show changes in this task; the booking page will list all eighteen times under one heading until Task 5.

- [ ] **Step 5: Move every other test off the old date**

Replace old slot ids with these, and recompute any expected clock text or UTC stamp from the new slot (UTC is Amman minus three hours):

| Old id | New id | Used as |
|---|---|---|
| `2026-11-28T10:00` | `2026-12-08T18:00` | a valid slot |
| `2026-11-28T10:20` | `2026-12-08T18:30` | a second valid slot |
| `2026-11-28T11:00` | `2026-12-08T19:00` | a valid slot (emails: "7:00 PM", `DTSTART:20261208T160000Z`) |
| `2026-11-28T16:00` | `2026-12-09T18:00` | a valid slot |
| `2026-11-28T17:00` | `2026-12-09T19:00` | another valid slot |
| `2026-11-28T21:40` | `2026-12-10T20:30` | the last slot (`DTSTART:20261210T173000Z`, `DTEND:20261210T174500Z`) |
| `2026-11-28T14:00` | `2026-12-08T21:00` | not a slot |
| `2026-11-28T10:07` | `2026-12-08T18:07` | not a slot |
| `2026-11-28T03:00` | `2026-12-08T03:00` | not a slot |

Also:
- `src/lib/format-time.test.ts`: the first slot reads `6:00 PM` and `6:00 م`; `2026-12-10T20:30` reads `8:30 PM` and `8:30 م`; the noon test passes `{ startMinutes: 12 * 60 }` and expects `12:00 PM`. The two break-range tests pass literal minutes (`14 * 60`, `16 * 60`), and the windows test expects `[[1080, 1260]]`.
- `src/repositories/bookings/bookings_impl.test.ts`: the burst that spreads one email over twenty different slots uses `SLOTS.length` instead of `20`.
- Leave `src/lib/interviewer-session.test.ts` and the sample sentence in `src/core/services/email/isolate.test.ts` alone; they name instants and text, not slots.
- `src/core/services/email/send-booking-emails.test.ts` still expects the date text `Saturday 28 November 2026`, because the message files have not changed yet. Task 4 changes it.

- [ ] **Step 6: Run the whole suite and the type check**

Run: `npm test`
Expected: every test passes.
Run: `npx tsc --noEmit`
Expected: no errors.

- [ ] **Step 7: Commit**

```bash
git add -A
git commit -m "feat: derive eighteen slots across three evenings"
```

---

### Task 2: Booking closes on Sunday morning

**Files:**
- Create: `src/lib/booking-window.ts`, `src/lib/booking-window.test.ts`, `src/lib/public-booking.ts`, `src/lib/public-booking.test.ts`
- Modify: `src/repositories/bookings/types.ts`, `src/lib/booking-outcome.ts`, `src/lib/booking-outcome.test.ts`, `src/app/[locale]/actions/create-booking.ts`, `messages/en.json`, `messages/ar.json`

**Interfaces:**
- Consumes: `EVENT_CONFIG.bookingClosesAt`, `parseClock`, `eventInstant` (Task 1)
- Produces:
  - `bookingClosesAtUtc(): Date` and `isBookingClosed(now: Date): boolean` in `src/lib/booking-window.ts`. Closed means `now >= bookingClosesAtUtc()`.
  - `BOOKING_ERROR_CODES.closed = "booking-closed"`
  - `src/lib/public-booking.ts`: `type PublicBookingDeps = { now: () => Date; isClosed: (now: Date) => boolean; repo: Pick<BookingsRepo, "create"> }` and `createPublicBooking(booking: Booking, deps: PublicBookingDeps): Promise<Result<SlotClaim>>`
  - Message key `booking.errors.bookingClosed`

- [ ] **Step 1: Write the failing tests**

`src/lib/booking-window.test.ts`:

```ts
test("booking closes at 9:00 AM Amman on Sunday 6 December", () => {
  assert.equal(bookingClosesAtUtc().toISOString(), "2026-12-06T06:00:00.000Z");
});

test("booking is open until the closing instant and closed from it onwards", () => {
  assert.equal(isBookingClosed(new Date("2026-12-03T10:00:00.000Z")), false);
  assert.equal(isBookingClosed(new Date("2026-12-06T05:59:59.999Z")), false);
  assert.equal(isBookingClosed(new Date("2026-12-06T06:00:00.000Z")), true);
  assert.equal(isBookingClosed(new Date("2026-12-08T15:00:00.000Z")), true);
});
```

`src/lib/public-booking.test.ts`, with a `repo` stub that records calls and returns `{ type: "success", data: "created" }`:

```ts
test("a closed portal refuses with the closed code and writes nothing", async () => {
  const result = await createPublicBooking(BOOKING, { now: () => NOW, isClosed: () => true, repo });
  assert.equal(result.type, "failure");
  assert.equal(errorCodeOf(result.failure), "booking-closed");
  assert.equal(calls.length, 0);
});

test("an open portal passes the booking to the repository and returns its answer", async () => {
  const result = await createPublicBooking(BOOKING, { now: () => NOW, isClosed: () => false, repo });
  assert.deepEqual(result, { type: "success", data: "created" });
  assert.deepEqual(calls, [BOOKING]);
});

test("the clock handed to the closing check is the injected one", async () => {
  const seen: Date[] = [];
  await createPublicBooking(BOOKING, { now: () => NOW, isClosed: (now) => (seen.push(now), false), repo });
  assert.deepEqual(seen, [NOW]);
});
```

Add to "each repository code resolves to its key" in `src/lib/booking-outcome.test.ts`:

```ts
assert.equal(failureCodeToState("booking-closed", t).message, "T:bookingClosed");
```

- [ ] **Step 2: Run them to see them fail**

Run: `node --test src/lib/booking-window.test.ts src/lib/public-booking.test.ts src/lib/booking-outcome.test.ts`
Expected: FAIL (missing modules; `booking-closed` maps to `T:unexpected`).

- [ ] **Step 3: Implement**

`bookingClosesAtUtc` splits `bookingClosesAt` on `T` and calls `eventInstant`. `createPublicBooking` returns a failure in the same shape `bookings_impl.ts` builds (`{ type: "failure", failure: { type: "server", code, message } }`) when closed, otherwise `deps.repo.create(booking)`. Map the new code to `bookingClosed` in `ERROR_KEY_BY_CODE`. In the action, replace `bookingsRepo.create(booking)` with `createPublicBooking(booking, { now: () => new Date(), isClosed: isBookingClosed, repo: bookingsRepo })`. The interviewer's manual add is not touched.

Add the message in both files:

```json
"bookingClosed": "Booking is closed."
```

```json
"bookingClosed": "أُغلق باب الحجز."
```

- [ ] **Step 4: Run the suite**

Run: `npm test && npm run launch-check`
Expected: both pass.

- [ ] **Step 5: Commit**

```bash
git add -A
git commit -m "feat: refuse public bookings after the closing time"
```

---

### Task 3: The Meet link reader and the calendar file

**Files:**
- Create: `src/lib/meet-url.ts`, `src/lib/meet-url.test.ts`, `src/lib/calendar-place.ts`, `src/lib/calendar-place.test.ts`
- Modify: `src/lib/ics.ts`, `src/lib/ics.test.ts`, `src/app/[locale]/api/ics/route.ts`, `messages/en.json`, `messages/ar.json`

**Interfaces:**
- Consumes: `isHttpUrl` from `src/lib/placeholder-content.ts`
- Produces:
  - `readMeetUrl(env: Readonly<Record<string, string | undefined>> = process.env): string | null` in `src/lib/meet-url.ts`. Returns the trimmed `MEET_URL` when `isHttpUrl` accepts it, otherwise `null` after `console.error("meet link not configured")` with no second argument.
  - `calendarPlace(t: (key: string, values?: Record<string, string | number>) => string, meetUrl: string | null): { location: string; description: string | undefined }` in `src/lib/calendar-place.ts`
  - `BuildIcsInput` gains `description?: string`, emitted as a `DESCRIPTION:` line directly after `LOCATION:`, escaped and folded like the other text lines
  - Message keys `confirmation.calendarLocation` and `confirmation.calendarJoin`

- [ ] **Step 1: Write the failing tests**

`src/lib/meet-url.test.ts` (capture `console.error` the way `send-booking-emails.test.ts` does):

```ts
const MEET = "https://meet.google.com/abc-defg-hij";

test("a clean link is returned, trimmed, and nothing is logged", () => {
  const { result, lines } = capture(() => [readMeetUrl({ MEET_URL: MEET }), readMeetUrl({ MEET_URL: `  ${MEET}\n` })]);
  assert.deepEqual(result, [MEET, MEET]);
  assert.equal(lines.length, 0);
});

test("anything that is not a clean http(s) URL counts as missing", () => {
  for (const value of [undefined, "", "   ", "meet.google.com/abc-defg-hij", "TODO", "https://meet.google.com/abc defg"]) {
    const { result } = capture(() => readMeetUrl({ MEET_URL: value }));
    assert.equal(result, null, String(value));
  }
});

test("a missing link logs one fixed line that carries no value", () => {
  const { lines } = capture(() => readMeetUrl({ MEET_URL: "not-a-link-but-secret" }));
  assert.deepEqual(lines, ['["meet link not configured"]']);
});
```

`src/lib/calendar-place.test.ts`, with `const t = (key: string, values?: Record<string, string | number>) => (values ? `${key}|${values.url}` : key)`:

```ts
test("with a link, the location is the link and the description says how to join", () => {
  assert.deepEqual(calendarPlace(t, MEET), { location: MEET, description: `confirmation.calendarJoin|${MEET}` });
});

test("without a link, the location is the fallback wording and there is no description", () => {
  assert.deepEqual(calendarPlace(t, null), { location: "confirmation.calendarLocation", description: undefined });
});
```

Add to `src/lib/ics.test.ts`:

```ts
test("a link survives as the location and the description follows it", () => {
  const ics = unfold(build({ location: MEET, description: `Join on Google Meet: ${MEET}` }));
  assert.ok(ics.includes(`LOCATION:${MEET}\r\nDESCRIPTION:Join on Google Meet: ${MEET}\r\nEND:VEVENT`));
});

test("no description line is written when none is given", () => {
  assert.ok(!build().includes("DESCRIPTION"));
});
```

- [ ] **Step 2: Run them to see them fail**

Run: `node --test src/lib/meet-url.test.ts src/lib/calendar-place.test.ts src/lib/ics.test.ts`
Expected: FAIL (missing modules; no `DESCRIPTION` line).

- [ ] **Step 3: Implement**

Write the two modules and the `description` line. In the calendar route, replace the `venue` lookup with `const t = await getTranslations({ locale })` and pass `calendarPlace(t, readMeetUrl())` into `buildIcs`, keeping `summary: t("confirmation.eventSummary")`.

Add the messages:

```json
"calendarLocation": "Google Meet",
"calendarJoin": "Join on Google Meet: {url}"
```

```json
"calendarLocation": "Google Meet",
"calendarJoin": "للانضمام عبر Google Meet: {url}"
```

- [ ] **Step 4: Run the suite**

Run: `npm test && npm run launch-check && npx tsc --noEmit`
Expected: all pass.

- [ ] **Step 5: Commit**

```bash
git add -A
git commit -m "feat: read the Meet link on the server and put it in the calendar file"
```

---

### Task 4: Date labels and the emails

**Files:**
- Create: `src/lib/event-copy.test.ts`
- Modify: `messages/en.json`, `messages/ar.json`, `src/core/services/email/slot-facts.ts`, `src/core/services/email/templates/applicant-confirmation.ts`, `src/core/services/email/templates/interviewer-notification.ts`, `src/core/services/email/send-booking-emails.ts`, `src/core/services/email/index.ts`, `src/core/services/email/send-booking-emails.test.ts`

**Interfaces:**
- Consumes: `Slot.date` (Task 1), `readMeetUrl`, `calendarPlace` (Task 3)
- Produces:
  - Message keys `booking.dates.<date>` for the three dates, `booking.timeZoneNote`, `confirmation.whereLabel`, `confirmation.where`, `confirmation.joinMeet`, `confirmation.meetPending`
  - `type SlotFacts = { date: string; time: string; duration: string; where: string }` and `buildSlotFacts(t, slotId, locale): SlotFacts`; `date` is `t(`booking.dates.${slot.date}`)`, `where` is `t("confirmation.where")`. `venueLocation` is deleted.
  - `ApplicantConfirmationInput` gains `meetUrl: string | null`
  - `EmailDeps` gains `readMeetUrl: () => string | null`

- [ ] **Step 1: Add the messages**

English, under the keys named:

```json
"booking.dates": {
  "2026-12-08": "Tuesday 8 December 2026",
  "2026-12-09": "Wednesday 9 December 2026",
  "2026-12-10": "Thursday 10 December 2026"
},
"booking.timeZoneNote": "All times are Amman time (GMT+3).",
"booking.confirmed.note": "Please join a few minutes early.",
"confirmation.whereLabel": "Where",
"confirmation.where": "Online, on Google Meet",
"confirmation.joinMeet": "Join on Google Meet",
"confirmation.meetPending": "Your Google Meet link will be sent to you by email before your interview.",
"email.confirmation.intro": "Your online interview with Court House+ is confirmed. These are the details.",
"email.notification.subject": "New interview booking: {date}, {time}"
```

Arabic:

```json
"booking.dates": {
  "2026-12-08": "الثلاثاء 8 كانون الأول 2026",
  "2026-12-09": "الأربعاء 9 كانون الأول 2026",
  "2026-12-10": "الخميس 10 كانون الأول 2026"
},
"booking.timeZoneNote": "جميع الأوقات بتوقيت عمّان (GMT+3).",
"booking.confirmed.note": "يُرجى الانضمام قبل الموعد بدقائق قليلة.",
"confirmation.whereLabel": "المكان",
"confirmation.where": "عبر الإنترنت، على Google Meet",
"confirmation.joinMeet": "انضم عبر Google Meet",
"confirmation.meetPending": "سيصلك رابط Google Meet عبر البريد الإلكتروني قبل موعد مقابلتك.",
"email.confirmation.intro": "تم تأكيد مقابلتك عبر الإنترنت مع Court House+. وهذه تفاصيلها.",
"email.notification.subject": "حجز مقابلة جديد: {date}، {time}"
```

The dotted names above are paths; write them as nested objects. `venue.*`, `booking.eventDate`, `confirmation.venueLabel` and `confirmation.openMap` stay until Tasks 5 and 6, because screens still read them.

- [ ] **Step 2: Write the failing tests**

`src/lib/event-copy.test.ts` reads both message files with `readFileSync` and holds its own weekday and month tables (English names; Arabic weekdays `الأحد، الاثنين، الثلاثاء، الأربعاء، الخميس، الجمعة، السبت`; Arabic months in the Levantine form, December being `كانون الأول`):

```ts
for (const locale of ["en", "ar"] as const) {
  test(`${locale}: there is exactly one date label per event date`, () => {
    assert.deepEqual(Object.keys(load(locale).booking.dates).sort(), [...EVENT_CONFIG.dates].sort());
  });

  test(`${locale}: each label names the right weekday, day, month and year`, () => {
    for (const date of EVENT_CONFIG.dates) {
      const [year, month, day] = date.split("-").map(Number);
      const weekday = WEEKDAYS[locale][new Date(Date.UTC(year, month - 1, day)).getUTCDay()];
      assert.equal(load(locale).booking.dates[date], `${weekday} ${day} ${MONTHS[locale][month - 1]} ${year}`);
    }
  });
}
```

In `src/core/services/email/send-booking-emails.test.ts`: give `harness` a second option, the Meet link, defaulting to `const MEET = "https://meet.google.com/abc-defg-hij"`, wired as `readMeetUrl: () => meetUrl`. Then:

```ts
test("confirmation carries the facts the screen shows, the link and the calendar file", async () => {
  // booking() is 2026-12-08T19:00, locale en
  for (const fact of ["7:00 PM", "Tuesday 8 December 2026", "15 minutes", "Online, on Google Meet", "Amman time", MEET]) {
    assert.ok(message.html.includes(fact), `html: ${fact}`);
    assert.ok(message.text.includes(fact), `text: ${fact}`);
  }
  assert.ok(message.html.includes(`href="${MEET}"`));
  assert.ok(ics.includes("DTSTART:20261208T160000Z"));
  assert.ok(ics.includes(`LOCATION:${MEET}`));
  assert.ok(ics.includes(`DESCRIPTION:Join on Google Meet: ${MEET}`));
});

test("without a link the applicant is told it will follow, and no link is invented", async () => {
  // harness with readMeetUrl returning null
  const pending = translatorFor("en")("confirmation.meetPending");
  assert.ok(message.html.includes(pending) && message.text.includes(pending));
  assert.ok(!message.html.includes("meet.google.com") && !message.text.includes("meet.google.com"));
  assert.ok(ics.includes("LOCATION:Google Meet"));
  assert.ok(!ics.includes("DESCRIPTION"));
});

test("an Arabic confirmation keeps the link whole and isolates the date digits", async () => {
  // booking({ locale: "ar" })
  assert.ok(message.text.includes(MEET));
  assert.ok(message.html.includes(`href="${MEET}"`));
  assert.ok(message.html.includes('<span dir="ltr">7:00</span>'));
  assert.ok(/<span dir="ltr">8<\/span>/.test(message.html));
  assert.ok(/<span dir="ltr">2026<\/span>/.test(message.html));
});

test("the interviewer's subject names the day as well as the time", async () => {
  assert.equal(message.subject, "New interview booking: Tuesday 8 December 2026, 7:00 PM");
});

test("a cancellation names the evening that was cancelled", async () => {
  // sendCancellation(booking({ slotId: "2026-12-09T18:00" }))
  assert.ok(message.text.includes("Wednesday 9 December 2026"));
  assert.ok(message.text.includes("6:00 PM"));
  assert.ok(!message.text.includes("meet.google.com"));
});
```

Update the existing tests in that file that read `venue.address` or `booking.eventDate` to use the facts above instead.

- [ ] **Step 3: Run them to see them fail**

Run: `node --test src/lib/event-copy.test.ts src/core/services/email/send-booking-emails.test.ts`
Expected: the copy test passes once Step 1 is in; the email tests FAIL (venue rows, no link, old subject).

- [ ] **Step 4: Implement**

- `slot-facts.ts`: as under Interfaces.
- Confirmation template: rows are time, date, duration, where (`confirmation.whereLabel`). Paragraphs are greeting, intro, calendar, `booking.timeZoneNote`, `booking.confirmed.note`, then `confirmation.meetPending` only when `meetUrl` is `null`. Links are `[{ label: t("confirmation.joinMeet"), url: meetUrl }]` when there is a link, otherwise empty.
- Notification subject takes `{ date: facts.date, time: facts.time }`.
- `send-booking-emails.ts`: read the link once per confirmation through `deps.readMeetUrl()`, pass it to the template, and build the attachment with `calendarPlace(t, meetUrl)`.
- `index.ts`: `readMeetUrl: () => readMeetUrl()`.

- [ ] **Step 5: Run the suite**

Run: `npm test && npm run launch-check && npx tsc --noEmit`
Expected: all pass.

- [ ] **Step 6: Commit**

```bash
git add -A
git commit -m "feat: emails name the evening and carry the Meet link"
```

---

### Task 5: The applicant's screens

**Files:**
- Create: `src/lib/booking-screen.ts`, `src/lib/booking-screen.test.ts`, `src/app/[locale]/components/booking-closed.tsx`, `src/app/[locale]/types/booking-closed-props.ts`
- Modify: `src/app/[locale]/page.tsx`, `src/app/[locale]/page-client.tsx`, `src/app/[locale]/actions/create-booking.ts`, `src/app/[locale]/components/slot-grid.tsx`, `src/app/[locale]/components/booking-confirmation.tsx`, `src/app/[locale]/components/index.tsx`, `src/app/[locale]/types/page-client-props.ts`, `src/app/[locale]/types/booking-confirmation-props.ts`, `src/app/[locale]/types/booking-action-state.ts`, `messages/en.json`, `messages/ar.json`, `launch/launch-gate.test.ts`, `src/lib/event-copy.test.ts`
- Delete: `src/lib/venue-messages.test.ts`

**Interfaces:**
- Consumes: `eventDates`, `Slot.date` (Task 1); `isBookingClosed` (Task 2); `readMeetUrl` (Task 3); `booking.dates.*`, `booking.timeZoneNote`, `confirmation.where*`, `joinMeet`, `meetPending` (Task 4)
- Produces:
  - `resolveScreen(input: { booked: boolean; closed: boolean; everyUnavailable: boolean }): "confirmation" | "closed" | "full" | "form"` in `src/lib/booking-screen.ts`
  - `PageClientProps` gains `closed: boolean` and `meetUrl: string | null`; `BookingConfirmationProps` gains `meetUrl: string | null`; `BookingActionState` gains `meetUrl?: string | null`; `BookingClosedProps = { contactEmail: string }`
  - Message keys `booking.eventRange`, `booking.closesNotice`, `booking.closed.title`, `booking.closed.body`

- [ ] **Step 1: Write the failing tests**

`src/lib/booking-screen.test.ts`:

```ts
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
```

Add to `src/lib/event-copy.test.ts`, deriving every expectation from `EVENT_CONFIG.bookingClosesAt`:

```ts
for (const locale of ["en", "ar"] as const) {
  test(`${locale}: the closing sentence and the closed panel agree with the config`, () => {
    const [date, clock] = EVENT_CONFIG.bookingClosesAt.split("T");
    const [year, month, day] = date.split("-").map(Number);
    const weekday = WEEKDAYS[locale][new Date(Date.UTC(year, month - 1, day)).getUTCDay()];
    const time = formatSlotTime({ startMinutes: parseClock(clock) }, locale);
    const notice = load(locale).booking.closesNotice;
    for (const part of [weekday, ` ${day} `, MONTHS[locale][month - 1], String(year), time]) {
      assert.ok(notice.includes(part), `${locale} closesNotice: ${part}`);
    }
    const body = load(locale).booking.closed.body;
    for (const part of [weekday, `<n>${day}</n>`, MONTHS[locale][month - 1], `<n>${year}</n>`, "<mail>{email}</mail>"]) {
      assert.ok(body.includes(part), `${locale} closed.body: ${part}`);
    }
  });

  test(`${locale}: the privacy notice names 17 December 2026`, () => {
    const notice = load(locale).booking.fields.privacyNotice;
    assert.ok(notice.includes(`17 ${MONTHS[locale][11]} 2026`));
    assert.ok(!notice.includes("5 "));
  });
}
```

- [ ] **Step 2: Run them to see them fail**

Run: `node --test src/lib/booking-screen.test.ts src/lib/event-copy.test.ts`
Expected: FAIL (missing module; missing keys; old privacy date).

- [ ] **Step 3: Change the messages**

As in Task 4, the dotted names are paths; write them as nested objects.

English:

```json
"booking.intro": "Choose a 15-minute online interview slot between Tuesday 8 and Thursday 10 December 2026.",
"booking.eventRange": "Tuesday 8 to Thursday 10 December 2026",
"booking.closesNotice": "Booking closes on Sunday 6 December 2026 at 9:00 AM.",
"booking.fields.privacyNotice": "Your name, email address and phone number are used only to arrange and run your interview, and are seen only by the Court House+ interview team. They are deleted on 17 December 2026.",
"booking.fullyBooked.body": "Every time between Tuesday <n>8</n> and Thursday <n>10</n> December <n>2026</n> has been booked or has passed. If you still need an interview, please email <mail>{email}</mail>.",
"booking.closed.title": "Booking is closed",
"booking.closed.body": "Booking closed on Sunday <n>6</n> December <n>2026</n>. If you still need an interview, please email <mail>{email}</mail>."
```

Arabic:

```json
"booking.intro": "اختر موعدًا لمقابلة عبر الإنترنت مدتها 15 دقيقة بين الثلاثاء 8 والخميس 10 كانون الأول 2026.",
"booking.eventRange": "من الثلاثاء 8 إلى الخميس 10 كانون الأول 2026",
"booking.closesNotice": "يُغلق الحجز يوم الأحد 6 كانون الأول 2026 الساعة 9:00 ص.",
"booking.fields.privacyNotice": "يُستخدم اسمك وبريدك الإلكتروني ورقم هاتفك لتنظيم مقابلتك وإجرائها فقط، ولا يراها غير فريق المقابلات في Court House+. وتُحذف هذه البيانات في 17 كانون الأول 2026.",
"booking.fullyBooked.body": "جميع المواعيد بين الثلاثاء <n>8</n> والخميس <n>10</n> كانون الأول <n>2026</n> محجوزة أو انتهت. إذا كنت لا تزال بحاجة إلى مقابلة، يُرجى مراسلتنا على <mail>{email}</mail>.",
"booking.closed.title": "أُغلق باب الحجز",
"booking.closed.body": "أُغلق باب الحجز يوم الأحد <n>6</n> كانون الأول <n>2026</n>. إذا كنت لا تزال بحاجة إلى مقابلة، يُرجى مراسلتنا على <mail>{email}</mail>."
```

Remove from both files: the whole `venue` object, `confirmation.venueLabel`, `confirmation.openMap`, `booking.grid.morning`, `booking.grid.evening`. Keep `booking.grid.break` and `booking.eventDate` until Task 6.

- [ ] **Step 4: Retire the map-link check**

In `launch/launch-gate.test.ts`, delete the per-locale test named "venue.mapUrl is a real http(s) link" and the `isHttpUrl` import it alone used. Change nothing else in that file. Delete `src/lib/venue-messages.test.ts`; `meet-url.test.ts` now covers what makes a link usable.

- [ ] **Step 5: Implement the screens**

- `page.tsx`: compute `closed` with `isBookingClosed(now)`; read `meetUrl` with `readMeetUrl()` only when `confirmedSlotId` is not `null`, otherwise pass `null`.
- `create-booking.ts`: when the state is a success, return it with `meetUrl: readMeetUrl()` added. Never add it to any other state.
- `page-client.tsx`: choose the branch with `resolveScreen`. The link handed to the confirmation is the action state's `meetUrl` when the state is a success, otherwise the prop. Show `closesNotice` through `RichText` directly under the intro paragraph, so it appears on both steps.
- `booking-closed.tsx`: the same structure and classes as `fully-booked.tsx`, reading `booking.closed`.
- `slot-grid.tsx`: one section per `eventDates()` entry, headed by `<RichText>{t(`dates.${date}`)}</RichText>` in the heading the window names used; no break separator. Show `timeZoneNote` through `RichText` under the legend. Under the "Your slot" sentence, show the selected slot's date label as its own `RichText` line.
- `booking-confirmation.tsx`: under the title, the slot's date label as its own semibold `RichText` line, then the existing "starts at" sentence. The date row reads the slot's label. The venue row becomes `whereLabel` and `where`. With a link, a "Join on Google Meet" anchor takes the map button's place and classes, with `target="_blank"` and `rel="noopener noreferrer"`; without one, a paragraph shows `meetPending`. Show `timeZoneNote` under the list.

- [ ] **Step 6: Run everything**

Run: `npm test && npm run launch-check && npx tsc --noEmit && npm run lint`
Expected: all pass; the launch check reports 7 tests (it had 9 and loses the two map-link checks).

- [ ] **Step 7: Commit**

```bash
git add -A
git commit -m "feat: three evenings on the booking page, a Meet link on the confirmation"
```

---

### Task 6: The interviewer dashboard

**Files:**
- Modify: `src/app/[locale]/interviewer/page.tsx`, `src/app/[locale]/interviewer/page-client.tsx`, `src/app/[locale]/interviewer/types/schedule-row.ts`, `src/app/[locale]/interviewer/components/schedule-table.tsx`, `src/app/[locale]/interviewer/components/walk-in-form.tsx`, `src/app/[locale]/interviewer/components/cancel-confirm.tsx`, `src/core/new-components/common/dropdown/dropdown.tsx`, `src/core/new-components/common/dropdown/dropdown-props.ts`, `src/lib/slots.ts`, `src/lib/format-time.ts`, `src/lib/format-time.test.ts`, `messages/en.json`, `messages/ar.json`

**Interfaces:**
- Consumes: `Slot.date`, `EventDate` (Task 1); `booking.dates.*` (Task 4); `booking.eventRange` (Task 5)
- Produces:
  - `ScheduleRow` gains `date: EventDate`
  - `DropdownOption` gains `detail?: string`, rendered through `RichText` after the label, in the trigger and in the list
  - `slotWindows`, `SlotWindow` and `formatBreakRange` are deleted, with their tests
  - `booking.grid.break` and `booking.eventDate` are deleted from both message files

- [ ] **Step 1: Change the messages**

English: `interviewer.noneUpcoming` becomes "No more interviews booked."; `interviewer.attendance.arrived` and `interviewer.stats.arrived` become "Attended"; `interviewer.attendance.markArrived` becomes "Mark {name} as attended"; `interviewer.walkIn.open` and `interviewer.walkIn.title` become "Add an applicant".

Arabic: `interviewer.noneUpcoming` becomes "لا مقابلات أخرى محجوزة."; `interviewer.walkIn.open` and `interviewer.walkIn.title` become "إضافة متقدم". The Arabic attendance strings already read correctly and stay.

Delete `booking.grid.break` and `booking.eventDate` from both files. The stored attendance values (`arrived`, `no-show`) and the CSV do not change.

- [ ] **Step 2: Implement**

- `page.tsx`: add `date: slot.date` to each row.
- `page-client.tsx`: the header line reads `booking("eventRange")`. In "Up next", show the row's date label as its own `RichText` line above the time.
- `schedule-table.tsx`: before the first row of each date, a heading row (`<tr>` holding one `<th colSpan={3} scope="colgroup">`) with that date's label through `RichText`. Remove the break row and its helpers.
- `walk-in-form.tsx`: each option is `{ value: row.slotId, label: time, detail: dateLabel }`.
- `dropdown.tsx`: after each `<LtrRun>{label}</LtrRun>`, when `detail` is set, a muted `<span>` holding `<RichText>{detail}</RichText>`, separated by a gap, not by a typed character.
- `cancel-confirm.tsx`: the row's date label as its own `RichText` line above the sentence.
- Delete `slotWindows`, `SlotWindow`, `formatBreakRange` and the three tests in `format-time.test.ts` that exercise them.

- [ ] **Step 3: Prove nothing still refers to what was removed**

Run: `grep -rnE "slotWindows|SlotWindow|formatBreakRange|eventDate\b|venue|mapUrl|openMap|grid\.(morning|evening|break)" src launch messages`
Expected: no output except the sample placeholder sentence ("paste the venue map URL here") that `src/lib/ics-href.test.ts` and `launch/launch-gate.test.ts` each use to test the marker pattern.

Run: `grep -rn "2026-11-28" src launch messages`
Expected: only `src/lib/interviewer-session.test.ts` and the one invalid id in `src/lib/slots.test.ts`.

- [ ] **Step 4: Run everything**

Run: `npm test && npm run launch-check && npx tsc --noEmit && npm run lint`
Expected: all pass.

- [ ] **Step 5: Commit**

```bash
git add -A
git commit -m "feat: show the interviewer three evenings, day by day"
```

---

### Task 7: Documents

**Files:**
- Modify: `CLAUDE.md`, `README.md`, `docs/deploy-checklist.md`, `docs/client-copy-needed.md`

**Interfaces:**
- Consumes: everything above. Produces no code.

- [ ] **Step 1: Update `CLAUDE.md`**

- Opening paragraph: eighteen fifteen-minute online interview slots over three evenings, 8 to 10 December 2026, on Google Meet; booking closes 6 December at 9:00 AM Amman time; the portal is shut down on 17 December.
- "The slot config is the single source of truth": the config holds a list of dates and one window; ids look like `2026-12-08T18:00`; the closing time lives there too; the date labels in the message files are a worded copy held in step by `src/lib/event-copy.test.ts`.
- "Placeholders: text is loud, links are quiet": rewrite the link half. The map link is gone. The Meet link is `MEET_URL`, kept out of the message files because `NextIntlClientProvider` sends them to every visitor; its absence is deliberately not silent (fallback sentence plus one log line); state that the launch gate cannot check it.
- "Launch state": the gate no longer has a map-link check, and why.
- Runtime variables: add `MEET_URL`.
- "Shutdown obligation": 17 December 2026; the event is three evenings, not four days.
- Add one rule under "Arabic and bidi": a date label is never interpolated into a `t.rich` sentence; it is its own `RichText` element.

- [ ] **Step 2: Update `README.md`, `docs/deploy-checklist.md`, `docs/client-copy-needed.md`**

- `README.md`: the first sentence, to the new facts; add `MEET_URL` to the list of local variables as optional.
- `docs/deploy-checklist.md`: a dated section at the top, "Reopened for 8 to 10 December 2026", carrying the launch steps from the end of this plan; `MEET_URL` in the variable table with the note that changing it needs a redeploy and does not reach emails already sent; section 9 with the new deletion date, struck through the old one the way that file already does.
- `docs/client-copy-needed.md`: a dated status note at the top listing what changed, the new and reworded Arabic strings that have not been read by Court House+, and the three open items from the spec.
- Anything a reader must see literally (a tag, a type parameter, an expression with an asterisk) goes inside a code span.

- [ ] **Step 3: Run the documentation guard and the suite**

Run: `npm test`
Expected: all pass, including `docs-survive-rendering.test.ts`.

- [ ] **Step 4: Commit**

```bash
git add -A
git commit -m "docs: record the move to three online evenings"
```

---

### Task 8: Verify the whole change

**Files:** none, unless a check fails.

- [ ] **Step 1: The automated checks**

Run: `npm test && npm run launch-check && npm run lint && npx tsc --noEmit`
Expected: all pass.

- [ ] **Step 2: The build with no variables set**

Next reads `.env.local` during a build, so move it aside for the build and always put it back:

```bash
mv .env.local .env.local.aside; npm run build; status=$?; mv .env.local.aside .env.local; exit $status
```

Expected: the build succeeds. A failure naming a variable means a module-load read has crept in.

- [ ] **Step 3: Make a local run safe**

Confirm the local database is not production without printing either value:

```bash
node -e "const c=v=>v.trim().replace(/^[\"']|[\"']$/g,'');const r=f=>Object.fromEntries(require('fs').readFileSync(f,'utf8').split(/\r?\n/).filter(l=>l.includes('=')).map(l=>[l.slice(0,l.indexOf('=')).trim(),c(l.slice(l.indexOf('=')+1))]));const a=r('.env.local'),b=r('.env.vercel-production.local');console.log(a.MONGODB_URI===b.MONGODB_URI&&a.MONGODB_DB===b.MONGODB_DB?'SAME AS PRODUCTION':'different from production')"
```

Expected: `different from production`. If it prints `SAME AS PRODUCTION`, stop and ask the user; do not book anything locally.

If the local page shows the "could not load the available times" message, the local database is missing its indexes; run `node --env-file=.env.local scripts/ensure-indexes.mjs` once.

Start the dev server so that no real email leaves and a link is present:

```bash
RESEND_API_KEY=disabled-for-local-check MEET_URL=https://meet.google.com/abc-defg-hij npm run dev
```

- [ ] **Step 4: Check the screens in a browser, in Arabic and English**

On `/ar` and `/en`, at 360, 768 and 1440 wide, with the tab in the foreground:

- The time step shows three day sections of six times each, the closing sentence and the Amman-time line.
- Book one slot in each language. The confirmation shows the day, the time, "Online, on Google Meet" and a working "Join on Google Meet" button; the calendar download opens with the right day and the link.
- In a second browser profile with no booking, the page source and the network responses do not contain `meet.google.com`.
- Restart the dev server without `MEET_URL`: the confirmation shows the "will be sent to you by email" sentence and no button, and the server log shows `meet link not configured`.
- `/ar/interviewer`: three day headings, counters out of 18, "Up next" with its day, the manual-add list showing day and time, the cancel dialog naming the day.
- Evaluate `scripts/check-ltr-runs.js`, `scripts/audit-contrast.js` and `scripts/check-overflow.js` on each of those screens. The LTR walk must come back empty on the Arabic pages apart from the known `common.otherLanguage` entry.

The closed panel cannot be reached before Sunday without changing the config, and the config is not changed for a check. Its branch is pinned by `booking-screen.test.ts` and its copy by `event-copy.test.ts`; it is looked at for real in launch step 6.

- [ ] **Step 5: Clean up and report**

Cancel the local test bookings from the local dashboard. Report what was run and what was seen, including anything that could not be checked.

---

## Launch steps (the user's, not code)

These are outside the tasks. None is run without the user saying so at that moment.

1. Push the branch and merge or deploy it the way this project is normally released.
2. **Delete the three test bookings from the production database** (slot ids beginning `2026-11-28`), then confirm the dashboard reads 0 of 18.
3. Create the Meet link from the Court House+ Google account, with "Create a meeting for later" and access left on "Trusted".
4. Set `MEET_URL` in Vercel for Production and redeploy.
5. On a real phone, book once in Arabic and once in English: check the screen, the email in a real inbox, the calendar entry, and that the link opens the right meeting and the request to join reaches the host. Cancel both from the dashboard.
6. After 9:00 AM on Sunday 6 December: the public page shows "Booking is closed"; the dashboard still accepts a manual add.
7. On 17 December: both exports to Court House+, then the shutdown in `docs/deploy-checklist.md`.

**Correction, 2 December 2026.** The "confirm the dashboard reads 0 of 18" check above cannot detect leftover test bookings: the dashboard counts only rows built from the current slots, so an old `2026-11-28` booking is never counted whether or not it was deleted. The order was also corrected, so that `MEET_URL` is set before the one deployment and the first public version already carries the link. The operative list is the launch steps in `docs/deploy-checklist.md`.
