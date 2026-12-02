# Court House+ interview booking

A bilingual, Arabic-first booking portal: eighteen fifteen-minute online interview slots over three evenings, 8 to 10 December 2026, on Google Meet, one interviewer, a public link with no login. Booking closes on Sunday 6 December at 9:00 AM Amman time; the portal is shut down on 17 December 2026.

- `npm run dev` runs it locally. It needs `MONGODB_URI`, `MONGODB_DB`, `SESSION_SECRET` and `INTERVIEWER_PASSWORD` in `.env.local`; the mail variables are optional locally (sends fail quietly), and so is `MEET_URL` (the Google Meet link; without it the confirmation says the link will be sent by email).
- `node scripts/local-check-server.mjs` is the safe local run for checking the portal in a browser: it starts the dev server on port 3100 against an in-memory database, with mail disabled, a throwaway session secret, the interviewer password `local-check-password` and a sample Meet link (`--no-meet` leaves the sample out; see `CLAUDE.md`, "Audits"). Use it instead of `npm run dev` whenever `.env.local` holds production settings.
- `npm test` runs the `node --test` suite (correctness only; it stays green).
- `npm run launch-check` is the launch gate: **red on purpose** until the client's copy replaces every `TODO` in `messages/`, naming the keys that remain. It is not part of `npm test` or the build.
- `node scripts/ensure-indexes.mjs` creates the two unique indexes the no-double-booking guarantee rests on.
- `docs/client-copy-needed.md` is what to send the client. `docs/deploy-checklist.md` is everything deployment needs that code cannot do.
- `docs/rulings.md` is every decision taken on your behalf, with what each costs if wrong. `docs/deferred-findings.md` is the 51 findings raised during the build and deliberately left, nine of which want a human at the rehearsal.
- `CLAUDE.md` records the reasoning and the traps.
