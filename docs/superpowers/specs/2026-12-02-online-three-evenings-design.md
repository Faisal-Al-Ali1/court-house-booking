# Court House+ booking portal: three online evenings

**Date:** 2026-12-02
**Interview dates:** Tuesday 8, Wednesday 9 and Thursday 10 December 2026
**Status:** approved on 2 December 2026, including the retirement of the launch gate's map-link check

## Intent

The interviews did not happen on Saturday 28 November. Court House+ has moved them online and spread them over three evenings. The portal was built for one in-person day, so it still tells applicants to come to a building on a date that has passed, and it promises their data is deleted on 5 December.

The portal has to describe the event as it now is: an applicant picks one of eighteen evening slots across three days, and leaves with a Google Meet link, the right day and the right time. The interviewer has to see three evenings without confusing them. Booking has to stop on Sunday morning so the interviewer has a settled list two days before the first interview.

Nobody real has booked yet. The only bookings in production are three tests made by the client.

## What the client decided

These are the client's facts, as given on 2 December 2026:

- Interviews are online, on Google Meet. Applicants receive a Google Meet link.
- Three days: 8, 9 and 10 December 2026, from 6:00 PM to 9:00 PM.
- Each interview is 15 minutes with a 15-minute gap, so a slot starts every 30 minutes: 6:00, 6:30, 7:00, 7:30, 8:00 and 8:30 PM. Six per evening, eighteen in total.
- Applicants' data is deleted one week after the interviews: **Thursday 17 December 2026**.
- Booking closes on the morning of **Sunday 6 December 2026**, at **9:00 AM Amman time**.
- One Google Meet link shared by every applicant, for now. The client is not fully settled on this; see Open items.
- The interviewer can still add and cancel bookings after booking closes.
- The three test bookings in production can be removed.

## Goals

1. An applicant can see all three evenings, choose one slot, and always knows which day they chose.
2. A booked applicant gets the Google Meet link on the confirmation screen, in the confirmation email and in the calendar file.
3. The portal hands the Google Meet link only to someone holding a booking. It is never on the page for an ordinary visitor.
4. After 9:00 AM on Sunday 6 December the public page takes no new bookings, without a redeploy.
5. The interviewer sees the three evenings as three clearly separated days.
6. The privacy notice states the new deletion date.
7. It is live on Thursday 3 December, so applicants have Thursday, Friday and Saturday to book.

## Non-goals

- A separate Google Meet link per applicant. That needs the portal connected to the interviewer's Google account; it is a larger job with its own failure modes and is not attempted this week.
- Emailing reminders, or re-sending the link if it changes.
- Letting the client edit dates, times or the link from a screen. They stay in code and configuration.
- Different hours on different days. All three evenings share one window.
- A Google Meet button on the interviewer dashboard. The interviewer created the link and already has it. Easy to add later.
- Rewriting the historical documents in `docs/superpowers/` from November. They record what was true then.

## Anti-goals

Things that would make this a failure even if every feature works:

- An applicant joins on the wrong evening because a screen or email showed a time without its day.
- The Google Meet link is readable by any visitor to the booking page.
- A slot is double-booked. The two partial unique indexes stay exactly as they are.
- A booking is accepted after the closing time.
- An applicant books and is left with no way to join and no word about how the link will reach them.
- The old venue address, the map link or the 5 December date survives anywhere an applicant can see it.

## Constraints

- **Time.** Written Wednesday 2 December. Booking closes Sunday 6 December at 9:00 AM. Every day spent building is a day applicants cannot book. Jordan's weekend is Friday and Saturday, so the client is reachable on Thursday 3 December and then not until Sunday.
- **The house rules in `CLAUDE.md` all still apply:** no code comments, no `any`, logical properties only, applicant-facing text in the message files, `.ts`-extension imports for anything `node --test` can reach, environment reads inside functions only, error codes never messages, no applicant details in a URL or a log.
- **Slots are still never stored.** The database holds bookings only; the config stays the single source of truth for dates and times.
- **The new Arabic strings are a developer translation.** The November Arabic was read and approved on 26 November 2026 (`docs/client-copy-needed.md`); the strings added or reworded here have not been, and need the same reading before launch.
- **The message files are sent to every visitor's browser.** `src/app/[locale]/layout.tsx` wraps the page in `NextIntlClientProvider`, which hands the whole message file to the client. Anything written there is public.

## Approaches

Three ways of getting to three online evenings were considered.

1. **Teach this portal about several dates (chosen).** The config holds a list of dates instead of one; slots are derived for each date; every screen and email that shows a time also shows its day. Slot ids already contain the date (`2026-12-08T18:00`), and the database guarantee is keyed on the slot id and the email, so nothing in the booking logic or the indexes changes. One link, one dashboard, one export, and one booking per person across all three evenings.
2. **Three copies of the portal, one per evening.** No change to the slot model, but three links to announce, three dashboards and three exports, and the one-booking-per-email rule would only hold inside each copy, so one person could take a slot on all three evenings. Rejected.
3. **Move to Calendly**, the fallback named in the November checklist. It handles several days and Google Meet out of the box. It gives up the Arabic-first page and the client's branding, has no one-booking-per-person rule, and puts applicants' data in another service with its own retention, against a privacy notice that names who holds it and when it is deleted. Rejected while the portal can be changed in time.

Approach 1 was chosen by the developer; the client and the user described outcomes and left the method open.

Three smaller choices inside approach 1, all the developer's calls:

- **Where the Google Meet link lives.** In the message files, like the old map link, or in a server-side environment variable. The message files are public (see Constraints), so the link goes in an environment variable, `MEET_URL`, and reaches the browser only for a visitor with a confirmed booking.
- **How a date is worded.** Assembled in code from weekday and month names, produced by the platform's date formatter, or written out per date in the message files. Written out per date was chosen: three short strings per language that a person can read and correct, no risk of the server and the browser formatting a date differently, and it follows how the single date was already handled. A test ties the strings to the config so they cannot drift.
- **How three days are laid out.** Tabs, one per day, or three sections stacked on one page. Stacked was chosen: eighteen buttons fit comfortably, and an applicant sees every free time at once instead of hunting through tabs.

## The design

### The config

`src/core/config/event.ts` changes from one date to a list, and gains the closing time:

- `dates`: `2026-12-08`, `2026-12-09`, `2026-12-10`
- `windows`: one window, `18:00` to `21:00`
- `interviewMinutes`: 15, `gapMinutes`: 15
- `bookingClosesAt`: `2026-12-06T09:00`, read as Amman local time
- `timeZone` and `utcOffsetMinutes` are unchanged

The single `date` field is removed, not kept beside the list.

### Slots

A slot gains its date: `{ id, date, startMinutes }`. Slots are generated date by date, so the list is in chronological order and sorting by id gives the same order. The id format is unchanged. `slotStartUtc` uses the slot's own date. The expected result is exactly eighteen ids, six per date, the last of each evening at `20:30`.

Everything that asks "when is this slot" or "has it passed" already goes through these functions, so the repository, the past-slot check and the calendar file follow without their own changes beyond the type.

### Date wording

Each date has one label per language in the message files, under `booking.dates`, keyed by the date:

| Key | English | Arabic |
|---|---|---|
| `2026-12-08` | Tuesday 8 December 2026 | الثلاثاء 8 كانون الأول 2026 |
| `2026-12-09` | Wednesday 9 December 2026 | الأربعاء 9 كانون الأول 2026 |
| `2026-12-10` | Thursday 10 December 2026 | الخميس 10 كانون الأول 2026 |

A test in `src/lib` checks, for both languages, that every config date has a label, that there is no label for a date not in the config, and that each label carries the right weekday and day number for its date. That is what stops the message files becoming a second, drifting copy of the dates.

`booking.eventDate` is replaced by a range string, "Tuesday 8 to Thursday 10 December 2026", used in the page introduction, the fully-booked and closed panels and the dashboard header.

### The applicant's booking page

The time step shows three stacked sections, one per day, each headed by its date label, with the "Morning", "Evening" and "Break" furniture removed because each day is now one unbroken window.

```
Choose a time
Booking closes on Sunday 6 December 2026 at 9:00 AM.
All times are Amman time (GMT+3).
14 of 18 times available

Tuesday 8 December 2026
[ 6:00 PM ] [ 6:30 PM ] [ 7:00 PM ]
[ 7:30 PM ] [  Taken  ] [ 8:30 PM ]

Wednesday 9 December 2026
[ 6:00 PM ] [ 6:30 PM ] [ 7:00 PM ]
[ 7:30 PM ] [ 8:00 PM ] [ 8:30 PM ]

Thursday 10 December 2026
[ 6:00 PM ] [ 6:30 PM ] [ 7:00 PM ]
[ 7:30 PM ] [ 8:00 PM ] [ 8:30 PM ]

Your slot: Tuesday 8 December 2026, 6:30 PM
[ Edit my details ]  [ Confirm booking ]
```

The "Amman time" line is new. Interviews are online, so an applicant may not be in Jordan; the calendar file already carries the exact instant and converts by itself.

The selection summary and every other place that names a chosen slot shows the date with the time.

### The confirmation screen

```
You are booked
Your interview is on Tuesday 8 December 2026 at 6:30 PM.

Time       6:30 PM (Amman time)
Date       Tuesday 8 December 2026
Duration   15 minutes
Where      Online, on Google Meet

[ Join on Google Meet ]  [ Add to calendar ]

Please join a few minutes early.
```

The venue name, address and map button are removed. The date row comes from the booked slot, not from a fixed sentence.

### The Google Meet link

- It is the environment variable `MEET_URL`, read inside a function at request time through one small reader in `src/lib`, in the same style as the mail configuration. A value that is not an `http(s)` URL counts as missing.
- That one reader is the only place the link comes from. If the client later wants a link per applicant, that is the seam to change.
- The link reaches the browser in exactly two ways: in the result of a successful booking, which only the person who just booked receives, and in the page when the signed cookie names a live booking for the slot in the address. A visitor without a confirmed booking never receives it.
- It appears in the confirmation email as a link, and in the plain-text part as the address.
- In the calendar file, the location is the link and the description carries a short translated "join" line with the link. This applies to the downloaded file and the emailed attachment.
- It is never written to a log, an error or a URL of the portal.

**What this protects, and what it does not.** Keeping the link out of the public page stops it being read by a casual visitor, a crawler or anyone the booking address is forwarded to. It does not make the link secret: it is one link shared by every applicant, and anyone can obtain it by booking a free slot. There is also an existing path, left unchanged on purpose: submitting an already-booked email address again with its own slot is treated as the same booking and shows the confirmation, without comparing the name or phone. That is how an applicant who lost the page gets it back, and it means someone who knows an applicant's email address and tries the slots can reach the link too. Both are accepted for a shared link. The real control is the interviewer, as host of the meeting, admitting only the person expected at that time.

**When the link is missing.** A missing map link was only an omission; a missing meeting link leaves an applicant with nowhere to go. So the absence is not silent: the confirmation screen and email say "Your Google Meet link will be sent to you by email before your interview", the calendar location reads "Google Meet", and the server logs a fixed line with no data in it. This is a safety net, not a way to launch: the deploy checklist requires the link to be set and tested before the address is shared, because the portal has no way to send that later email, and someone at Court House+ would have to do it by hand from the export.

**If the link changes after people have booked,** the screen and the calendar download follow the new value after a redeploy, but emails already sent keep the old one. The link should be settled before launch.

### Closing booking

- A pure function in `src/lib` answers "is booking closed at this instant" from `bookingClosesAt` and the fixed Amman offset, with the clock passed in.
- The public booking action checks it before touching the repository and returns a stable code that the page maps to a translated message, like every other outcome.
- The check lives in the public action's path, not in the repository, because the interviewer's manual add uses the same repository method and must keep working after closing.
- **While booking is open, the page says when it closes** (the developer's call; the client did not ask for it). The line appears on both steps of the form, as one sentence per language in the message files. A test ties its day number and hour to `bookingClosesAt`, the same way the date labels are tied to the dates, so the sentence and the config cannot disagree.
- The page is already rendered per request, so at 9:00 AM the form is replaced by a "Booking is closed" panel with the contact email, in the same shape as the existing fully-booked panel. No redeploy is needed.
- A visitor with a confirmed booking still sees their confirmation and can still download the calendar file after closing.
- If both are true, "closed" is shown rather than "fully booked".

### Emails

- The date in every email comes from the booked slot's label.
- Applicant confirmation: time, date, duration and "Where: Online, on Google Meet", the join link, the calendar attachment, and "Please join a few minutes early". A short line states that times are Amman time.
- Interviewer notification: the subject carries the date and the time, since "6:30 PM" alone no longer identifies a slot.
- Cancellation: unchanged apart from the date.

### The interviewer dashboard

- The header shows the date range.
- The four counters cover all three evenings: booked and free out of eighteen.
- The schedule is one list with a heading row before each day's six slots.
- "Up next" shows the day as well as the time. The line shown when nothing is left drops the word "today".
- The manual-add form lists free slots as day and time. The cancel dialog names the day and the time.
- Wording follows the move online: "Add a walk-in" becomes "Add an applicant", and "Arrived" becomes "Attended". The stored attendance values and the CSV column values do not change.
- The CSV columns are unchanged; the slot column already includes the date. The file name carries the first and last date.

### Smaller consequences

- The booking cookie expires at the end of the last interview day in Amman, not the first.
- `venue.*` and the map-link strings leave both message files. The helper that formatted a break between two windows and the window list it used are removed if nothing else uses them.
- **The launch gate loses one check.** `launch/launch-gate.test.ts` asserts that `venue.mapUrl` is a real link. The venue no longer exists, so that one check is retired with it; every other check in the gate stays as it is and no allow-list is added. `CLAUDE.md` says the gate must not be loosened, so this is called out here for explicit approval. The Google Meet link cannot take its place in the gate, because the gate reads the message files and the link is deliberately not in them; the checklist step and the visible fallback text cover it.
- The privacy notice in both languages names **17 December 2026**. The gate's existing check that the notice names a date keeps passing.

### Documents

`CLAUDE.md`, `README.md`, `docs/deploy-checklist.md` and `docs/client-copy-needed.md` are updated to the new facts: the dates and slot count, the single window, the closing time, `MEET_URL` and why it is not in the message files, the retired map-link rule, and the shutdown date of 17 December. The November spec and plan are left as history.

## Launch steps that are not code

1. **Remove the three test bookings from the production database** before the new version goes live. Delete the documents outright, on the user's explicit go-ahead at that moment, and confirm the dashboard reads 0 of 18. Do not cancel them from the dashboard: that emails the testers, leaves three cancelled rows in the client's export, and after this change the old slots no longer appear on the dashboard at all. Left in place, they would silently block those three email addresses from booking.
2. Set `MEET_URL` in Vercel for Production (and Preview, if previews are used), then redeploy.
3. Book once in each language on a real phone: check the day and time on screen, the email, the calendar entry, and that the link opens the right meeting.
4. Confirm from a browser with no booking that the page source does not contain the link.
5. After 9:00 AM on Sunday 6 December, confirm the public page shows the closed panel and the dashboard still accepts a manual add.
6. On 17 December, the shutdown in `docs/deploy-checklist.md`: both exports to Court House+, then delete the cluster and the project.

**Correction, 2 December 2026.** The "confirm the dashboard reads 0 of 18" check above cannot detect leftover test bookings: the dashboard counts only rows built from the current slots, so an old `2026-11-28` booking is never counted whether or not it was deleted. The order was also corrected, so that `MEET_URL` is set before the one deployment and the first public version already carries the link. The operative list is the launch steps in `docs/deploy-checklist.md`.

## Testing

Following the project's rule, logic is proven with `node --test` and screens are checked in a browser.

- Tests first for: the slot list (eighteen ids, six per date, in order), slot start instants on each date, the closing check on both sides of 9:00 AM Amman, the cookie expiry, the date labels and the closing sentence against the config, the Meet link reader, the calendar file with and without a link, each email with and without a link, the new closed outcome, and the export file name.
- Existing tests that hardcode 28 November or the old hours are updated to follow the config.
- `npm test`, `npm run launch-check`, `npm run lint`, and `npm run build` in a shell with no variables set, all green.
- The three browser audits (unisolated Latin and digits, contrast, overflow) at 360, 768 and 1440 in both languages, on the time step, the confirmation, the closed panel and the dashboard. Every new string with a digit or Latin text in it goes through `RichText`, `LtrRun` or an `n` tag (written as `<n>` in the message files).

## Left to the builder

- Names of new functions, files, message keys and the closed-booking code.
- Whether the date reaches components as a prop or is looked up from the slot.
- The exact markup and spacing of the day headings, inside the existing visual language.
- The order of work, and which existing tests are rewritten against the config and which keep literal values.
- The exact Arabic and English wording of the new strings, within what is described above. The Arabic keeps the Levantine month names already in use.

## Open items for Court House+

None of these blocks the build.

1. **The Google Meet link itself.** It must be created from the Google account the interviewer will be signed in to during the interviews, because on a personal Google account only the meeting's creator can admit people who ask to join. The developer may create it from the Court House+ account instead of waiting for the client to send it, with their agreement first: it is their account, and a sign-in from a new device is likely to alert them or ask them to verify it anyway. Use "Create a meeting for later" so the link is reusable across all three evenings, and leave the meeting's access on "Trusted", not "Open", so each applicant has to be admitted and cannot walk in on the interview before theirs. With one shared link an early applicant will ask to join while the previous interview is still running; the 15-minute gap makes that manageable. Google's help lists a 60-minute cap on free personal accounts for calls with three or more people, and none that matters for one-to-one calls, so admit one applicant at a time and rejoin the same link if a call is ever cut. Both points should be tried once before launch.
2. **Whether one shared link stays.** If they want a link per applicant, that is a separate piece of work and should be decided before launch, not after applicants hold the shared one.
3. Confirmation of the 9:00 AM closing hour and the 17 December deletion date, since both are printed to applicants.
