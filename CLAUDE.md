# CLAUDE.md

This file guides Claude Code in this repository. It records the reasoning and the traps, not an inventory of files; read the code for what exists.

Arabic-first (RTL), bilingual interview booking portal for Court House+, a Jordanian organisation. Eighteen fifteen-minute online interview slots over three evenings, 8 to 10 December 2026, on Google Meet, one interviewer, a public link, no applicant login. Booking closes on Sunday 6 December at 9:00 AM Amman time, and the portal is shut down on 17 December 2026 (see the last section). Next.js 16 App Router, Tailwind v4, next-intl v4, MongoDB (Atlas), Resend. It was first built for one in-person day, Saturday 28 November; the interviews moved online and the portal was changed to match, so the November documents in `docs/superpowers/` describe a different event and are history. The toolchain and conventions come from the sibling projects; where this one deviates, the deviation is explained below.

Rules that apply to every change: **no code comments, ever** (a name carries the intent); **no `any`, no `@ts-ignore`**; **logical properties only** (`ms-`, `pe-`, `start-`, never `ml-`, `pr-`, `left-`); applicant-facing text goes through the message files.

## Launch state

`npm test` is correctness only and **stays green**. The launch gate is a separate command, **`npm run launch-check`** (`launch/launch-gate.test.ts`), which is **red on purpose** until the client's copy lands: it fails while any `TODO` marker or the sample English address remains in `messages/ar.json` or `messages/en.json`, and its failure message lists the keys, so the output is the to-do list. It is the launch gate, not a broken test; do not delete it, loosen it or add keys to an allow-list. It is split out because a suite that is red for days teaches everyone to ignore its output, and a real regression would hide among the expected failures. It has seven tests. It once also asserted that `venue.mapUrl` was a real link; the venue left with the move online, so that one check was retired with it (approved on 2 December 2026), and nothing else in the gate changed and no allow-list was added. Its replacement is not in the gate: the Meet link is deliberately absent from the message files the gate reads, so the gate **cannot** see a missing `MEET_URL`; the deploy checklist step and the visible fallback text cover it (see "Placeholders"). It is **not wired into `prebuild`**, deliberately: that would stop Vercel building previews while placeholders remain, and previews are how the portal is tested in that state. The client's list is `docs/client-copy-needed.md` and the manual launch steps are `docs/deploy-checklist.md`.

## The testing deviation

The sibling projects have no test runner. This one does, and that is a deliberate deviation: **`node --test` for pure functions and the repository only** (`npm test`, globs over `src/lib`, `src/repositories`, `src/core`), no Jest, no Vitest, no React Testing Library. The reason is that a double-booking is the one failure here that cannot be caught by looking at a page, and the concurrency and idempotency of the claim logic, the HMAC signing, the CSV escaping, the ICS output and the email templates are all pure or database-level and cheap to prove exhaustively. The repository tests run against a real `mongod` (`mongodb-memory-server`), including 20-way concurrent bursts.

Consequences to respect:

- **UI is not unit tested.** It is checked in a browser (the audits below). Keep components thin: logic worth testing belongs in `src/lib` or `src/core/services` as a pure function with injected dependencies (see `cancel-flow.ts`, `confirm-from-request.ts`), so `node --test` can reach it.
- Server actions are thin wrappers over those functions. A server action that cannot be tested directly gets its logic extracted, not a test harness.
- A new directory with tests must be added to the glob in `package.json`, or the tests silently never run. `launch/` is the one directory that must **not** be in that glob.
- When a fix is driven by an observed bug, write the failing test first. When a test cannot discriminate (it passes with the code broken), mutate the code and watch it fail before trusting it.

## The `.ts`-extension import rule

**Anything `node:test` can reach uses relative imports with an explicit `.ts` extension** (`import { x } from "./slots.ts"`), because Node runs the TypeScript directly and resolves neither the `@/` alias nor extensionless paths. That covers everything under `src/lib`, `src/repositories`, `src/core/services` and their transitive imports, plus the JSON imports (`with { type: "json" }`). The `@/` alias is fine everywhere else (components, routes, actions). `tsconfig.json` has `allowImportingTsExtensions` for this. A single `@/` import in a file reachable by a test makes `npm test` fail at module resolution, far from the cause; when tests fail with `ERR_MODULE_NOT_FOUND`, look for one.

## Environment: lazy reads, never at module load

**Read `process.env` inside a function, at request time, never at module load.** A module-level read becomes a Vercel *build-time* requirement (the build imports the module to collect page data), which breaks Preview builds that do not have the production secrets, and fails the build for anyone without a `.env`. This nearly shipped twice (the Mongo URI, then the session secret). The pattern is `requireEnv(name)` called from inside `getDb()`, `requireSessionSecret()`, `readMailConfig(env = process.env)`, and the interviewer password read. The mail module even has a test that importing it reads no configuration.

The check: `npm run build` in a shell with **none** of the variables set must succeed. Do it after touching anything that imports a variable. The one deliberate exception is `NEXT_PUBLIC_SITE_URL` in `src/core/constants/site.ts`: Next inlines it at build, and its fallback is `http://localhost:3000`, which would become the production `metadataBase`. Set it to the production URL before the production build; changing it needs a rebuild.

`SESSION_SECRET` is needed by far more than the booking cookie: interviewer sign-in and session checks, the calendar download and the confirmation gate all call `requireSessionSecret()`. Missing, the interviewer cannot sign in.

Runtime variables: `MONGODB_URI`, `MONGODB_DB`, `SESSION_SECRET`, `INTERVIEWER_PASSWORD`, `RESEND_API_KEY`, `MAIL_FROM`, `MAIL_REPLY_TO`, `INTERVIEWER_EMAIL`, `MEET_URL` (the Google Meet link; read only by `readMeetUrl` in `src/lib/meet-url.ts`), optional `INTERVIEWER_LOCALE`. Their meaning and the trade-offs are in `docs/deploy-checklist.md`.

## Literal invisible characters in source

Bidi marks (U+200E, U+200F, U+061C, U+202A to U+202E, U+2066 to U+2069) and the BOM (U+FEFF) must appear in source **only as escapes** (`‎`, or `String.fromCharCode`), never as the literal character. A literal one is invisible in review, survives copy-paste, and changes how neighbouring text renders. `src/lib/no-literal-bidi-controls.test.ts` walks every `.ts` and `.tsx` file under `src` and **fails the suite** on any literal one. It also asserts that the guard detects each class, so the guard cannot go vacuously green.

The trap: **editing tooling has twice converted a typed `\uXXXX` escape into the literal character on write** (an editor, then a script that built the backslash from a char code). The escape you typed is not the byte that lands on disk. So **write such files programmatically, building the escape from `String.fromCharCode(92)` or a code point, and let the guard catch any failure.** Never trust that the text you typed is the text that was saved; run `npm test` after any change that touches these characters. The CSV BOM check asserts `charCodeAt(0) === 0xFEFF` for the same reason.

## The slot config is the single source of truth, and slots are never stored

`src/core/config/event.ts` (`EVENT_CONFIG`) defines a list of dates (`2026-12-08`, `2026-12-09`, `2026-12-10`), one window (18:00 to 21:00) shared by every date, the 15-minute interview and 15-minute gap, the time zone (`Asia/Amman`) and its fixed UTC offset, and `bookingClosesAt` (`2026-12-06T09:00`, read as Amman wall-clock time). `generateSlots()` derives all eighteen slots from it, six per evening. **Slots are never stored in the database.** The database holds only bookings, each pointing at a slot id like `2026-12-08T18:00`. Whether a slot is free is "no active booking has this id"; whether it is past is computed from the clock. Consequences: changing a window or a date is a one-file change that needs no migration; a slot cannot be "out of sync" with the config; and the schedule's open rows are computed, not queried. Never add a slots collection, a cached slot list, or a second copy of the times (the tests were written to follow the config; a few still hardcode times and would need updating if the window changes).

Two things are deliberately held in step with the config by a test rather than derived from it. The worded date labels (`booking.dates.<date>`) and the closing sentence (`booking.closesNotice`, `booking.closed.body`) are written out per language in the message files, because a person can read and correct a written string and the server and browser cannot format it differently; `src/lib/event-copy.test.ts` fails if a label's weekday or day number disagrees with its date, if a date has no label or a label has no date, or if the closing sentence, the closed panel or the privacy notice disagrees with the config. Change a date or the closing time and that test tells you which strings to reword.

**The closing rule is applied in one place, `createPublicBooking` (`src/lib/public-booking.ts`), and not in the repository.** The interviewer's manual add uses the same repository method and must keep working after booking closes, so a check in the repository would break it. `isBookingClosed` (`src/lib/booking-window.ts`) takes the clock as an argument. The page is rendered per request, so at 9:00 AM the form is replaced by the closed panel without a redeploy; a visitor with a confirmed booking still sees their confirmation. When the page is both closed and fully booked it shows closed.

The offset is a constant because Jordan stopped observing daylight saving; do not replace it with a time-zone library without a reason.

## The two partial unique indexes are the no-double-booking guarantee

There is no application-level lock, no transaction and no check-then-insert that is relied upon. The whole guarantee is two unique indexes on `bookings`, each partial on `cancelledAt: null`:

- `{ slotId: 1 }` unique where `cancelledAt` is null: one active booking per slot.
- `{ email: 1 }` unique where `cancelledAt` is null: one active booking per person.

Partial, so that a cancelled booking stays in the collection for the export while freeing both the slot and the email. The repository inserts and, on a duplicate-key error, **resolves from the data** (idempotent re-submit of the identical booking, slot taken by someone else, email already holding another slot, or a conflict that vanished and is retried) rather than inferring from the error text.

`scripts/ensure-indexes.mjs` creates them. **The runtime guard (`assertBookingsIndexes` in `src/lib/mongo.ts`) never creates them**; it verifies on first use and turns a missing, conflicting or plain-unique index into a loud failure. That is deliberate: a deployment without the indexes must fail closed, not run unprotected. Email addresses are lowercased and trimmed before the insert, so case and padding cannot dodge the email index.

## Error codes, never messages

**Only stable error codes (`BOOKING_ERROR_CODES`, the claim outcomes) travel from the repository to the UI and into logs. Never a driver or library message, never `error.message`.** A MongoDB duplicate-key message contains the offending value, which is an applicant's email address; a message that reaches a log, a response or a toast is a personal-data leak. Logs carry error names, codes and counts only (`console.error("createBooking repository failure", { code })`). The user-facing wording is chosen on the UI side by code (`booking-outcome.ts` maps code to a message key), which also makes it translatable.

## Render-by-code and the PII rules

- **Render by code.** The server returns a code or a state (`status: "success" | "invalid" | "error"`, a claim outcome); the client maps it to a translated key. No server-composed sentence is shown to a user.
- **The applicant's email, name and phone never go in a URL, a log line, an error, a toast or the client payload of the interviewer page** (rows carry name and phone only, enforced by a type; the email stays on the server). The only place the email lives besides the database is the HttpOnly booking cookie, which is signed (HMAC), not encrypted, and is only ever sent back to the same browser.
- The `?booked=` URL carries the slot id only; the confirmation is shown only when the signed cookie names a **live** booking for that slot, so a copied link shows nothing to anyone else.
- The interviewer surface is the only authenticated one and is checked in four independent places (layout, page, the cancel action, the export route), because a layout does not wrap a route handler or a server action. Every check calls the same `isSignedIn`. Unset `INTERVIEWER_PASSWORD` rejects everyone.
- **No sign-in rate limit, by design**, because on serverless an in-memory counter is close to useless and a durable one costs a collection and a write per attempt; the compensating control is a **generated, high-entropy password**. Never replace it with a memorable one. This is a judgement about a site that lives about two weeks and holds eighteen slots, not a general position.
- CSV export defuses formula injection in names and wraps phone numbers as `="..."` so Excel keeps the leading `+` and `0`.
- Email failures are swallowed and logged by design, so mail can never block a booking; the interviewer is told on cancellation whether the applicant could be emailed.

## Text eaten by Markdown rendering

Anything in a `.md` file that a reader must see literally — a tag such as `<n>`, a type parameter such as `Success<T>`, an expression such as `14*60` — belongs **inside a code span**. Outside one, a renderer treats `<n>` and `<T>` as unknown HTML and hides them, and pairs up stray asterisks as emphasis, so `14*60 / 16*60` renders as `1460 / 1660`. The text is not wrong on disk; it is wrong on the screen of the person it was written for, which is worse, because the source review passes. This project shipped that defect three times, once in a translator instruction that told the reader to preserve tags the renderer had already removed.

`src/lib/docs-survive-rendering.test.ts` walks every committed `.md` outside `node_modules`, `.next` and `.superpowers`, skips fenced blocks, strips code spans, and **fails the suite** on an HTML-looking tag or a single `*` between two alphanumerics. It asserts that it catches each fragment this project has actually lost, and that it spares real emphasis, real code spans and autolinks, so it cannot go vacuously green. It is a lint for the two shapes we have been bitten by, not a proof that a document renders faithfully.

## Arabic and bidi

- **Every Latin letter or digit run on an Arabic page belongs inside `dir="ltr"`** through `LtrRun` (a `<span dir="ltr">`), or through `RichText`, which splits a message and wraps its runs. This is the rule for new code, not a description of the whole tree: the emails isolate every string and 21 on-screen strings go through `RichText`, but roughly 55 render bare, because ruling 65 in `docs/rulings.md` declined dozens of mechanical edits four days from the event and left the LTR walk to catch what the real Arabic exposes. Times, counts, phone numbers, dates and the brand all go through one. Do not render a time or number as bare text next to Arabic: the bidi algorithm will move the punctuation to the wrong side, and it only shows with real Arabic.
- **Message strings that contain numbers use `<n>{value}</n>` tags** rendered by `RichText`, not string concatenation. An applicant name is wrapped in `<bdi>` (it may be either script); `scripts/check-ltr-runs.js` accepts `<bdi>` as isolation and reports those separately.
- **A date label is never interpolated into a `t.rich` sentence; it is its own `RichText` element.** The label ("الثلاثاء 8 كانون الأول 2026") is mixed Arabic and digits, and dropping it into the middle of another sentence lets the bidi algorithm reorder the digits and punctuation around it. Render the label as a separate element beside the sentence, so it is isolated on its own.
- A link that names the other language carries `lang` **and** `dir` of the language it names (`getLangDir`).
- **The server-action locale trap:** a server action does not reliably know the page's locale, so the form submits `locale` as a field and the action validates it with `hasLocale`, falling back to the default. Never trust the field, never skip the check.
- **The proxy matcher needs a double backslash** (`.*\\..*` inside the string literal in `src/proxy.ts`, which the regex receives as `.*\..*`). With one backslash the lookahead rejects every non-empty path: unprefixed URLs 404 instead of redirecting. Lint, types and build stay green.
- **`setRequestLocale` in every layout and every page**, or the subtree silently leaves static generation.
- The root 404 has no translation provider, so its Arabic is written in `src/app/not-found.tsx`; it needs a native speaker's review.

## Placeholders and the Meet link: nothing missing is silent

**Placeholder text renders visibly** (`TODO-AR: ...` on the page): a visible marker is a loud reminder and a placeholder that looks like copy is the dangerous kind. Every pending value carries the `TODO` marker. The launch check also matches `Example Street` as a backstop, from when the venue address was an unmarked, finished-looking sample that would have been read to applicants.

The November rule was "visible text, hidden links": a missing map link was only an omission, and a wrong one sent an applicant to the wrong place. **The map link and the venue are gone, and the rule went with them.** The one link that matters now is the Google Meet link, and the reasoning is reversed. A missing meeting link leaves an applicant with nowhere to go, so its absence must not be silent.

- **The link is the environment variable `MEET_URL`, not a message key.** `src/app/[locale]/layout.tsx` wraps the page in `NextIntlClientProvider`, which sends the whole message file to every visitor's browser, so anything written in `messages/` is public. `readMeetUrl` (`src/lib/meet-url.ts`) is the only place the link is read, lazily, at request time; a value that is not an `http(s)` URL counts as missing. If a link per applicant is ever wanted, that reader is the seam to change.
- **It reaches the browser in exactly two ways:** in the result of a successful booking (only the person who just booked receives it), and in the page when the signed cookie names a live booking for the slot in the address. A visitor without a confirmed booking never receives it, and it is never written to a log, an error or a URL. This keeps it from a crawler or a forwarded booking link; it does not make it secret, because it is one link shared by every applicant and anyone can get it by booking a free slot. The real control is the interviewer, as host, admitting only the person expected.
- **When it is missing, the absence is loud.** The confirmation screen and the email say the link will be sent by email (`confirmation.meetPending`), the calendar location reads "Google Meet", and the server logs the fixed line `meet link not configured`, which carries no data. This is a safety net, not a way to launch: the portal cannot send that later email, so someone would have to do it by hand from the export.
- **The launch gate cannot check it.** The gate reads the message files, and the link is deliberately not in them, so it stays green with `MEET_URL` unset. The check is a step in `docs/deploy-checklist.md`: set it, redeploy, book once and open the link. Changing it later takes a redeploy and does not reach emails already sent.

## Audits (browser, by hand)

Three snippets in `scripts/` are evaluated in the browser console (or injected into a same-origin iframe at each width); each returns a result object and is an IIFE:

- `check-ltr-runs.js`: walks the text nodes of `html[lang="ar"] main` for `[A-Za-z0-9]` with no `dir="ltr"` (or `<bdi>`) ancestor. The list must be empty on every Arabic page. Note that while the Arabic copy is still `TODO-AR:` English, every placeholder string is correctly reported; judging the structure with stand-in Arabic filler is sound for **structure only**. The filler contains no Latin, and Latin inside plain message text ("Court House+", "CSV", a number) is exactly what real translation introduces, and `RichText` isolates only the `<n>`, `<who>` and `<call>` tags. **The real Arabic must be re-walked unconditionally when it lands**, and the Arabic emails are outside every automated check (the walk covers `html[lang="ar"] main` only), so they need a manual bidi look.
- `audit-contrast.js`: WCAG contrast for every text node, at 360, 768 and 1440 in both locales.
- `check-overflow.js`: elements that spill at 360. Titles take `hyphens-auto [overflow-wrap:anywhere]`.

Traps, all of which have cost time:

- **Normalise computed colours through a canvas, never a regex.** Chrome returns `lab()`, `oklab()` and `color-mix()` results from `getComputedStyle`; parsing those as RGB makes every figure garbage. Assign the colour to a canvas `fillStyle`, `fillRect` one pixel and read it back (and fail loudly if `fillStyle` did not change, because an unparsed colour is silently ignored). This was got wrong twice in the sibling project.
- **Foreground the tab before measuring anything.** React's streaming reveal runs inside `requestAnimationFrame`, which Chrome pauses while a tab is hidden, so a backgrounded tab (or a hidden browser pane) reports an empty page or two `<main>` elements, and the page is not broken. Also wait for `readyState === "complete"`, for fonts and for image decode.
- A same-origin iframe is the cheap way to measure widths: one page, many widths, shared cookies. The document's vertical scrollbar takes 15px of an iframe's width; compare against `innerWidth`, not `clientWidth`, in RTL.
- Contrast and overflow are checked at 360, 768 and 1440; an audit at one width proves nothing about the others.
- Colours are defined only in `src/app/tailwind.css`; `scripts/solve-tokens.mjs` prints the values that were hand-copied into it, and nothing checks the two agree.

## Shutdown obligation

This portal collects applicants' names, emails and phone numbers for one event, three online evenings (8 to 10 December 2026), and **must not outlive its purpose**. The deletion date given by Court House+ on 2 December is **Thursday 17 December 2026**, one week after the last interview; it is printed to every applicant in the privacy notice, and the client has still to confirm it (see the open items in `docs/client-copy-needed.md`). After the event: export the CSV from the interviewer page, and take a database export from Atlas; hand **both** to Court House+ (the data goes to the client, not to us); then, on a date agreed **in writing before launch** (recorded in `docs/deploy-checklist.md`), **delete the Atlas cluster and the Vercel project**, revoke the Resend key, and discard the secrets. The interviewer session runs for twelve hours from sign-in independent of the event date, precisely so the export still works after the event. Deleting the data is the obligation; the only copies that remain are the two the client holds.

<!-- BEGIN:nextjs-agent-rules -->

# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->
