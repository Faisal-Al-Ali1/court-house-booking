# Deployment checklist

## Reopened for 8 to 10 December 2026 (2 December 2026)

The interviews did not happen on Saturday 28 November. Court House+ moved them online, on Google Meet, over three evenings: Tuesday 8, Wednesday 9 and Thursday 10 December 2026, from 6:00 PM to 9:00 PM Amman time, eighteen slots. Booking closes on **Sunday 6 December 2026 at 9:00 AM** Amman time, and the portal is shut down on **Thursday 17 December 2026**. The sections below were written for the November event; where one no longer holds it is struck through or carries a note, and the rest still applies. The design and its reasoning are in `docs/superpowers/specs/2026-12-02-online-three-evenings-design.md`.

**Nothing has been deployed with this change.** The production database still holds three test bookings made by the client for the old date. Every step here is the developer's, and none is run without the user saying so at that moment.

Launch steps, in order:

- [ ] **1. Create the Meet link** from the Court House+ Google account, because on a personal Google account only the meeting's creator can admit people who ask to join, and the interviewer will be signed in to that account. Use "Create a meeting for later" so one link serves all three evenings, and leave the meeting's access on "Trusted", not "Open", so each applicant has to be admitted and cannot walk in on the interview before theirs. The client has said they will hand the developer the Court House+ Google account for this; **that has not happened yet**. It is their account, and a sign-in from a new device is likely to alert them, so tell them first. The link is one link for every applicant, which the client is not fully settled on (see `docs/client-copy-needed.md`).
- [ ] **2. Set `MEET_URL`** in Vercel for Production. It takes effect on the next deployment, which is step 5, so the first public version already has it. The link must be settled before the address is shared: the portal has no way to send a later "here is your link" email, so applicants who book while it is unset are left with a sentence saying the link will come by email, and someone at Court House+ would have to send it by hand from the export. Changing it after people have booked follows on screen and in the calendar download after a redeploy, but **does not reach emails already sent**.
- [ ] **3. Send Court House+ the new and reworded Arabic strings to read** (the list is in `docs/client-copy-needed.md`), and get their confirmation of the 9:00 AM closing and the 17 December deletion date, **before the address is shared**. Both dates are printed to every applicant, and the Arabic strings are a developer translation nobody at Court House+ has read yet.
- [ ] **4. Delete the three test bookings outright from the production database** (slot ids beginning `2026-11-28`), then **verify in Atlas** that `bookings` holds no document whose slot id begins `2026-11-28`. Delete the documents; do **not** cancel them from the dashboard. Cancelling emails the testers, leaves three cancelled rows in the client's export, and after this change the old slots no longer appear on the dashboard at all, so they could not be cancelled that way anyway. Left in place they silently block those three email addresses from booking, because the one-active-booking-per-email index still covers them. The dashboard cannot confirm the deletion: it counts only rows built from the current slots, so an old `2026-11-28` booking is never counted whether or not it was deleted.
- [ ] **5. Merge and deploy once.**
- [ ] **6. Sign in to the dashboard, download the CSV and confirm it holds the header row only.** The export is the one view that still shows old rows: it lists every booking in the collection, cancelled ones and old slots included.
- [ ] **7. Rehearse on a real phone, in Arabic and in English.** Check the day and time on the screen, in the email in a real inbox (the Arabic email too) and in the calendar entry (the event must be on the right evening at the right Amman time, not shifted), and that the link opens the right meeting and that the request to join reaches the host. Try the Meet behaviour once as well: admit one applicant at a time, and rejoin the same link if a call is cut. Google's help lists a 60-minute cap on free personal accounts for calls with three or more people and none that matters for one-to-one calls, so this is a check, not a known problem. Cancel one rehearsal booking from the dashboard to see the cancellation email. Then **delete every rehearsal booking outright from the database**, and download the CSV again to confirm it is header-only, so the client's export never carries rehearsal rows (a cancelled booking stays in the export).
- [ ] **8. Confirm the link is not public.** From a browser with no booking, view the page source of the booking page, in both languages, and confirm it does not contain the Meet link. It appears only to someone who has just booked, or whose signed cookie names a live booking.
- [ ] **9. After 9:00 AM on Sunday 6 December:** the public page shows "Booking is closed"; a browser that booked still shows its confirmation on the plain link; the dashboard still accepts a manual add. The interviewer can add and cancel bookings after closing on purpose. The middle check needs a browser that holds a live booking; if no applicant can show you theirs, make one rehearsal booking shortly before 9:00 AM, check it after, then delete it outright and confirm the CSV is header-only again.
- [ ] **10. On 17 December 2026:** both exports to Court House+, then the shutdown in section 9.

**Correction, 2 December 2026.** The first version of these steps deployed first, deleted the test bookings "before the new version goes live" second, and set `MEET_URL` with a redeploy fourth, which left a public window in which a booking was promised a link by email that the portal could not send. Its check "confirm the dashboard reads 0 of 18" could not fail, for the reason given in step 4. The order above replaces it; the design and the plan in `docs/superpowers/` carry a note pointing here.

**Never rehearse with a plain `npm run dev` on a machine whose `.env.local` holds production credentials.** It would write test bookings into the production database and email the client. The safe local run is `node scripts/local-check-server.mjs` (see `CLAUDE.md`, "Audits"); it is for local checks only and does not replace step 7, which needs the deployed instance.

`npm run launch-check` is green and **cannot see `MEET_URL`**: the gate reads the message files and the link is deliberately not in them (it would be sent to every visitor's browser). Steps 2, 7 and 8 are the only check on the link.

Superseded by this section, kept below as history: the November event date, the venue and map-link items, the thirty-slot counts, and the 5 December deletion date.

Everything here is something the code cannot do for you. Nothing was deployed or sent from the build machine; every item that needs the live instance, real credentials, a real inbox or a real phone is written down here to be done by hand.

~~The event is **Saturday 28 November 2026**.~~ **Superseded: see the section above.** Jordan's working week is Sunday to Thursday, so Friday is the weekend: the client can be reached **Wednesday 25 and Thursday 26 November only** before the event. Work backwards from that.

## 1. Run the launch check

```
npm run launch-check
```

This is step one. It fails while any `TODO` marker (or the sample English address) remains in `messages/ar.json` or `messages/en.json`, and its failure message names every offending key, so the output is the to-do list. The full list for the client, with the open questions and the data-protection notice, is `docs/client-copy-needed.md`. Send it first; everything else can proceed in parallel.

It is deliberately **not** part of `npm test` (which stays green and tests correctness only, so a real regression is never lost among expected failures), and deliberately **not** wired into `prebuild`. Wiring it in would make Vercel refuse to build with placeholders, which would also block the preview deploys needed this week to test the portal while placeholders are still in place. The omission is a decision, not an oversight. Do not launch to the public with it red unless the client has agreed in writing to the fallback.

## 2. Environment variables

Set all of these in Vercel for **Production**.

**Preview must use a separate database.** If Preview shares the production `MONGODB_URI`/`MONGODB_DB`, every test booking made on a preview deploy consumes one of only ~~thirty~~ eighteen real slots (2 December 2026), and a preview that is never cleaned up silently shrinks the event. Give Preview its own Atlas database (a second database name on the same cluster is enough; run `ensure-indexes.mjs` against it too) and its own `SESSION_SECRET`. If you do not want working previews, leave Preview unset.

| Variable | Required at runtime | Notes |
|---|---|---|
| `MONGODB_URI` | yes | Atlas connection string. Without it every page that lists slots shows the "could not load" message and booking fails. |
| `MONGODB_DB` | yes | Database name. The same value must be given to `ensure-indexes.mjs`. |
| `SESSION_SECRET` | yes | Long random string. See 2.2. |
| `INTERVIEWER_PASSWORD` | yes | See 2.1. If unset, sign-in is refused for everyone (it fails closed). |
| `RESEND_API_KEY` | yes, for email | Without it no email is sent and the only trace is a log line. Booking still succeeds. |
| `MAIL_FROM` | yes, for email | An address on the verified Resend domain. |
| `MAIL_REPLY_TO` | yes, for email | Where applicants' replies go. Comes from the client. |
| `INTERVIEWER_EMAIL` | yes, for email | Where the new-booking notification goes. |
| `MEET_URL` | yes, for the Meet link | The shared Google Meet link, an `http(s)` URL; anything else counts as missing. Read only on the server, because the message files are sent to every visitor's browser. **Changing it needs a redeploy, and does not reach emails already sent.** Missing, the screen and the email say the link will be sent by email and the server logs `meet link not configured`. |
| `INTERVIEWER_LOCALE` | optional | `ar` or `en`. Defaults to `ar`. See 2.4. |

**None of these is needed at build time.** Every read happens lazily, inside a request. A build with all of them unset must succeed; verify with `npm run build` in a clean shell. If a build starts demanding one, a module-load read has crept in (see `CLAUDE.md`).

**Set `NEXT_PUBLIC_SITE_URL` to the production URL before the production build.** It is the one build-time variable. Next inlines it into `metadataBase`; if it is unset, the fallback `http://localhost:3000` is baked into the production pages' metadata. It is not a runtime secret, but it must exist when the deployment is **built**, and changing it needs a **rebuild** (a redeploy of the same build is not enough).

### 2.1 `INTERVIEWER_PASSWORD`: generate it, do not choose it

**Changed on 2 December 2026.** Court House+ asked for a simpler password that it chose itself, in place of the generated one, and the owner accepted it knowing that nothing limits sign-in attempts. The advice in this section was given and declined; it still describes the safer practice. If that password is ever suspected of being guessed: set a new value for `INTERVIEWER_PASSWORD`, set a new `SESSION_SECRET` so that every dashboard session is signed out (this also resets applicants' on-screen confirmations; their emails still carry the link), and redeploy.

Generate a long random value: a password manager's generator at 20 or more characters, or `node -e "console.log(require('crypto').randomBytes(24).toString('base64url'))"`. **Do not use a memorable password.**

There is deliberately **no rate limit on sign-in.** On serverless an in-memory counter does not survive across instances, and a durable one would mean a new collection and a database write on every attempt. The trade was accepted because the site lives ~~four days and holds thirty records~~ about two weeks and holds eighteen slots (2 December 2026; the November figures were four days and thirty), **provided the password is high-entropy**. A weak password with no rate limit would be negligent. Password entropy is the only control; do not weaken it. Vercel's firewall rate limiting on the interviewer route is optional defence in depth.

Share it with the interviewer over a channel that is not the public booking link, and do not leave it in a ticket or chat that outlives the event.

### 2.2 `SESSION_SECRET`: required, and it gates more than the cookie

Without it:

- **The interviewer cannot sign in at all.** Sign-in and every later session check need the secret, so on ~~Saturday~~ the interview evenings (2 December 2026) the schedule, the cancel action and the CSV export are all out of reach.
- **The calendar download fails** (the endpoint answers 404, because it proves the booking by the signed cookie).
- **The confirmation screen never shows**, on the booking itself or on a later visit: the applicant lands back on the booking form.
- The booking itself still succeeds and the confirmation email still goes out; only the signed cookie write is swallowed. That is the one part that fails quietly, and it is the least important of the four.

Set a long random value before the link is shared, and test sign-in on the deployed instance. Changing it later signs the interviewer out and invalidates every confirmation cookie.

### 2.2a Do not let the portal be publicly reachable before the copy lands

Two things were learned the hard way on 25 November 2026, when a deployment meant as a preview went live publicly for
about twenty minutes.

**`vercel deploy` puts a project's FIRST deployment into production, whatever you intended.** Vercel says so in its own
output, after the fact: "This is the project's first deployment, so it was assigned to production. Future deployments
will be preview deployments unless you use `--prod`." Pass an explicit target on every deploy and never rely on the
default.

**Verify protection from a network that has no Vercel session, before trusting it.** The deploy response reported
`"deploymentProtection": ["vercel_authentication"]`, and the booking page was nevertheless served to an anonymous
phone on mobile data. A claim in an API response is not a test. Check from a device that is not signed in to Vercel,
and note that a fixed line which resets `*.vercel.app` (see below) cannot perform this test at all — a connection
reset looks exactly like a site that is not there.

**Root cause, found on 25 November 2026 while deploying for real.** Vercel Authentication has two scopes and the
project was on the wrong one. `Standard Protection` reads, in Vercel's own words, *"Protect all except production
Custom Domains for your project"* — so `booking.interviewslot.xyz` was excluded by design while the API went on
answering `"deploymentProtection": ["vercel_authentication"]`. The claim was true and the host was public at the
same time. The setting is now **All Deployments** ("Protect all domains"), which Hobby does offer. Verified by an
anonymous request rather than by a field: every path on the custom domain answers `302` to `vercel.com/sso-api`
with the body `Protected by Vercel Authentication`. A custom domain is not a `*.vercel.app` host, so the ISP reset
described below does not interfere and this test can be run from the developer's own line.

To read a protected deployment as an authenticated client, use `vercel curl <url>`. It prints a warning that it
bypasses protection, so it can never answer the public-access question — run plain `curl` for that.

**Shareable Links cannot be created from this dashboard, found on 25 November 2026.** The Share button on a
deployment does offer *"Anyone with the link"*, but choosing it never fires the creation request: the scope menu
and Copy Link both go disabled, and `Settings -> Deployment Protection` goes on reading **"No active shareable
links"**. It is not a plan limit. The dialog's own permission call,
`GET /api/v3/aliases/<alias>/protection-bypass/permissions`, answers HTTP 200 with
`{"canCreateShareableLink":true,"canUpdateProtectionBypass":true,...}`, and no POST follows it. The only other
anomaly in the same capture is a browser content blocker killing `vercel.com/api/stream/internal` with
`net::ERR_BLOCKED_BY_CLIENT` on a reconnect loop, so **retry the dialog in a browser with no extensions before
concluding anything about the account or the plan.** The settings page has no create button of its own: the Share
button on a deployment is the only path to a shareable link.

**To look at a protected deployment by hand, sign in to Vercel in that same browser first.** An anonymous request
to the custom domain redirects to `vercel.com/login?next=…` — a full login page, not an interstitial with a
"continue" button — so the visitor has to complete a Vercel login **as the identity that owns the project**.
Signing in as any other identity ends at a protection page rather than at the site, which looks identical to not
being signed in at all.

**On a phone, go in through the dashboard, not the address bar.** On 25 November 2026 signing in at `vercel.com`
on a phone and then opening `booking.interviewslot.xyz` directly still ended at the protection page. Opening the
project in the Vercel dashboard and tapping **Visit** on the deployment loaded the site first time. Same account,
same phone, same browser — only the route in differed. Give the dashboard route to anyone who has to check the
portal while protection is on.

**Shareable Links are the thing to use for anyone outside the account, and they are broken.** Until Vercel's
dialog works, there is no way to show the portal to Court House+ without either adding them to the Vercel team or
taking protection off for a window. Plan for that before the copy review, not during it.

**Why it matters more than placeholder Arabic looking untidy:** a reachable portal writes to the production database
with working credentials. A stranger can consume one of only thirty real slots, and submit a name, email address and
phone number under a data-protection notice that is still the text `TODO: paste the data-protection notice here`.
Nothing was booked in this instance; both databases were confirmed empty afterwards.

**`*.vercel.app` is reset by at least one Jordanian fixed-line ISP** — the developer's own. DNS resolves, `vercel.com`
answers 200, and the handshake to the project's `vercel.app` host is reset; the same URL loads over mobile data. Any
applicant on that ISP would get a dead link rather than an error page. A subdomain of a domain you control, pointed at
Vercel, removes the problem, because the filter never sees `vercel.app` in the handshake.

### 2.3 `MAIL_REPLY_TO`

**Set to `courthousepluss@gmail.com` on 25 November 2026 — as the developer's assumption, not the client's
instruction.** Court House+ supplied that address as the interviewer's; nobody has confirmed it is where applicants'
replies should land. It matters because `email.footer` promises applicants that "replying to it reaches the Court
House+ team", and because `readMailConfig()` throws without it, which stops **every** email, not just replies.
Confirm with the client and change the one line if it differs.

`INTERVIEWER_EMAIL` is the same address, so the interviewer's notifications and the applicants' replies land in one
inbox. Fine for ~~thirty~~ eighteen applicants (2 December 2026); worth the client knowing.

### 2.5 The portal's public URL

**`https://booking.interviewslot.xyz`**, a CNAME to `35bfa3c3f3a92e3e.vercel-dns-017.com` (a project-specific target,
not the generic `cname.vercel-dns.com`; read the real value from the project's Domains page rather than assuming).
Vercel reports it `configured-correctly`.

`NEXT_PUBLIC_SITE_URL` is already set to that URL in both scopes, **before** the first build, so the build-time trap
in section 2 never fires and no rebuild is needed. Using this domain rather than `court-house-booking.vercel.app`
also sidesteps the fixed-line ISP that resets `*.vercel.app` (section 2.2a).

### 2.4 `INTERVIEWER_LOCALE` stays `en`, now as a choice rather than a workaround

The original reason is gone: the Arabic landed on 25 November 2026, so the interviewer's Arabic notification no longer carries placeholder text. `INTERVIEWER_LOCALE=en` is left in place anyway, as the developer's choice, because the Arabic is an unreviewed developer translation and this is the one email whose reader is known and internal. Ask Court House+ which language the interviewer wants (question 2 in `client-copy-needed.md`) and flip the single variable if they say Arabic.

## 3. Database (MongoDB Atlas)

1. Create the cluster and a database user with read/write on `MONGODB_DB` only.
2. Network access: Vercel functions have no fixed IP, so Atlas needs `0.0.0.0/0` in the access list. Tell the client; the control is then the database password.
3. Choose the Atlas region close to the Vercel function region. **Settled on 25 November 2026:** the cluster is
   AWS Frankfurt (`eu-central-1`) and the four database-touching route segments carry
   `export const preferredRegion = "fra1"`. Measured from Amman, Frankfurt answers a round trip in **65 ms**
   against **234 ms** for the AWS Hong Kong cluster it replaced, with the cold connect down from 2.8 s to 1.1 s.
   `preferredRegion` is a preference, not a guarantee, so **confirm Settings -> Functions -> Region reads
   Frankfurt in the dashboard**; an M0 cluster's region cannot be changed after creation, so a later move means
   another new cluster.

   **`preferredRegion` was being overridden, found on 25 November 2026.** On Hobby a project has exactly one
   function region (`Settings -> Functions`: *"You are limited to 1 region on your current Hobby plan"*), and that
   single project setting beats all four route segments. The first production deployment answered
   `X-Vercel-Id: bom1::iad1::…` — edge in Mumbai, function in **Washington**, database in Frankfurt, which is worse
   than either region on its own. Fixed by committing `vercel.json` with `{"regions": ["fra1"]}`, which pins it in
   the repository instead of in a dashboard nobody re-reads; the next deployment answered `bom1::fra1::…`.
   **`X-Vercel-Id` is how this gets checked:** its second segment is the function region. The dashboard selector is
   also awkward — it refuses a second region with "Regions for Hobby projects are limited to 1" rather than
   swapping, so the old region has to be unchecked first.
4. **Run the index script against Atlas**, once per database (production and Preview). On Windows PowerShell the
   inline `VAR=value command` form does not exist, so put both values in the git-ignored `.env.local` and let Node
   read them — the password then stays out of the command line and the shell history:

   ```
   node --env-file=.env.local scripts/ensure-indexes.mjs
   ```

   On a POSIX shell, either that or:

   ```
   MONGODB_URI="<atlas uri>" MONGODB_DB="<db>" node scripts/ensure-indexes.mjs
   ```

   It prints `bookings indexes ensured`. The runtime guard (`assertBookingsIndexes` in `src/lib/mongo.ts`) turns a missing or conflicting index into a loud failure on the first request, but **it does not create the indexes**. These two partial unique indexes are the entire no-double-booking guarantee, so a deployment without them fails closed instead of risking a double booking.
5. **Confirm the Atlas server version accepts `partialFilterExpression`** (it does on any current tier; MongoDB 3.2 and later). The script would error if not. In Atlas, confirm both indexes show as `unique` with the partial filter `{ cancelledAt: null }`.

## 4. Email (Resend)

**Settled on 25 November 2026.** The sending domain is **`interviewslot.xyz`**, registered at Porkbun purely for this
and future client sending; it is not the client's domain, which `email.footer` already accounts for. The Resend domain
is `056c0064-500d-4880-a3cd-d913080f8a76`, region **`eu-west-1`** — region and return path cannot be changed after
creation. `MAIL_FROM` is **`interviews@interviewslot.xyz`**, a bare address: `formatFrom()` wraps `"Court House+"`
around it.

The root was registered with Resend rather than a `send.` subdomain. Resend puts the MX and SPF on `send.` by itself,
so the From address stays short and the root's MX is still free for mailboxes later.

Four records were added in Porkbun's DNS panel:

| Type | Host | Value |
| --- | --- | --- |
| TXT | `resend._domainkey` | the DKIM public key, `p=MIGfMA0GCSqGSIb3...` |
| MX | `send` | `feedback-smtp.eu-west-1.amazonses.com`, priority 10 |
| TXT | `send` | `v=spf1 include:amazonses.com ~all` |
| CNAME | `rsend` | `send.forge.rmta.net` |

Porkbun's two parking records (`ALIAS` on the root and a wildcard `CNAME`, both to `pixie.porkbun.com`) were left in
place; explicit records win over a wildcard. Remove them if the root is ever used for anything real.

Re-read the authoritative values any time with `resend domains get 056c0064-500d-4880-a3cd-d913080f8a76` rather than
copying them from a document.


1. **Verify the sending domain in Resend** (add the DNS records Resend gives you and wait for it to show Verified). Until it is verified **every send fails and the only trace is a log line**. That is tolerated by design, so a mail outage can never block a booking, but it is invisible in practice: a launch without a verified domain looks perfect and sends nothing.
2. Make sure `MAIL_FROM` is an address on that verified domain.
3. **The free plan's cap is 100 emails per day** (checked on resend.com/pricing, 25 November 2026; Pro and above
   have no daily limit). This event needs roughly ~~30 confirmations, 30 interviewer notifications and up to 30
   cancellations~~ 18 confirmations, 18 interviewer notifications and up to 18 cancellations (2 December 2026:
   eighteen slots, not thirty), plus two per rehearsal booking. Bookings spread over several days, so the cap binds only if the
   rehearsal and a burst of real bookings land on the same day. **Going over does not raise an error anyone will
   see:** the send fails, the booking still succeeds, and the only trace is a log line. Count your test sends on
   launch day, or rehearse the day before. **Check the Resend account's rate limit** for your plan. Sends from the portal are sequential, so a normal day is nowhere near it, but if Court House+ announces the link by broadcast and many applicants book in the same minute, the burst of confirmation plus notification emails could exceed it, and anything over the limit is dropped with only a log line.
4. Watch the Vercel function logs for `email not sent`. Logs carry error codes only, never an address.
5. **The send path was proven against the real Resend API on 25 November 2026**, before any domain existed, by
   sending from `onboarding@resend.dev` to the `delivered@resend.dev` test recipient through the project's own
   `sendBookingConfirmation` and `sendInterviewerNotification`. All three reached `last_event: delivered`, the From
   header rendered as `"Court House+" <...>`, the Arabic message carried a `dir="rtl"` wrapper with 15 `dir="ltr"`
   spans, and no bare Latin or digits survived outside a span. The account's monthly counter moved by exactly three,
   which is the independent proof the sends happened.

   **Two things that test could not prove.** The isolation ran against English `TODO-AR:` placeholders, so every
   string was one long Latin run — real Arabic produces mixed runs, and that is still unproven (the same caveat as
   the LTR audits in `CLAUDE.md`). And Resend's email record reports no attachment fields, so the `.ics` attachment
   cannot be confirmed from the API; that needs a real mailbox during the rehearsal.
6. **A deliberate deviation from Resend's own agent playbook** (`resend.com/setup.md`): it instructs the agent to
   rebuild each email as a Resend template and keep the HTML in Resend rather than in code. Declined. The templates
   here run every string through `isolateHtml` for bidi, read their copy from `messages/ar.json` and `messages/en.json`
   under the tag-parity launch gate, and generate a per-booking `.ics`. Moving them would fork the copy from the
   client's translation and discard reviewed work, to gain copy edits without a deploy that a one-day event does not
   need.

## 5. Re-run on the real cluster what only ran in memory

**Done at the repository layer on 25 November 2026**, against the real Atlas cluster (MongoDB 8.0.39) using the
`court_house_preview` database: the six-step claim sequence, and a 30-way concurrent burst across three slots
that produced exactly one winner per slot and twenty-seven `slot-taken`. Both databases' indexes were read back
and confirmed `unique` with the partial filter `{ cancelledAt: null }`, with no conflicting plain unique index.
Both databases were left empty. **What that did not cover is everything the deployment adds**: cold-start
latency, Vercel's function concurrency and connection reuse, and the pool errors that only appear in the
function logs. Re-run both from the deployed instance.

The claim logic ran only against an in-memory MongoDB (`mongodb-memory-server`). Run these against the real Atlas cluster on the deployed instance, then delete the test bookings and ~~confirm the schedule shows 0 of 30~~ download the CSV and confirm it holds the header row only (2 December 2026: eighteen slots now, and the dashboard counts only current slots, so the export is the check):

1. **The six-step claim sequence**: insert; the same slot by another applicant; the same email on another slot; the same email on the same slot (idempotent, not an error); cancel; re-insert. Each step must give the right outcome and leave exactly one active booking per slot and per email. The in-memory version is the test of that name in `src/repositories/bookings/bookings_impl.test.ts`.
2. **One concurrency burst.** Fire roughly thirty concurrent claims at the same few early slots. Expected: exactly one success per slot; every loser gets the refreshed grid; no connection-pool errors in the logs; cold-start latency tolerable. Localhost does not exercise this.

## 6. Rehearsal on a real phone, in both languages

Use an actual phone (iOS and Android if you can), on mobile data, in **Arabic and in English**, with throwaway names and your own email.

**As the applicant**

- [ ] Open the public link. Arabic is the default and reads right to left; the language switch works.
- [ ] Fill in the details, continue, pick a slot, submit.
- [ ] The confirmation screen shows the right day, time and the Google Meet link (~~venue~~: the venue was the November event).
- [ ] **Download the calendar file and open it in a real calendar app.** On **iOS Safari** it must still offer "Add to Calendar" even though the response is `Content-Disposition: attachment`. If Safari only downloads a file, that is a defect: report it. Check the event time is right in Amman time, not shifted.
- [ ] The confirmation email arrives, in the right language and direction, with the calendar attached, and Reply-To is the client's address. Check spam.
- [ ] Reload: the confirmation still shows (that is the cookie, which needs `SESSION_SECRET`).
- [ ] Try the same slot from a second device: it is refused and the grid refreshes.

**As the interviewer**

- [ ] Open the interviewer page and sign in with the interviewer password (since 2 December 2026 the one Court House+ chose; see 2.1). A wrong password shows the error.
- [ ] See the booking, with the applicant's phone as a tap-to-call link.
- [ ] Receive the notification email.
- [ ] Cancel the booking. The applicant receives the cancellation email and the slot is free on the public page.
- [ ] Cancel again with the mail settings deliberately broken: the interviewer sees "Slot freed, but we could not email ..." with the phone number. Restore the settings.
- [ ] **Export the CSV and open it in Excel.** Arabic names must be intact and phone numbers must keep their leading `+` or `0` (they are written as `="..."` text formulas on purpose, which looks odd in other tools). The time column may need widening.

## 7. Once the client's copy is in

**The copy landed on 25 November 2026. `npm run launch-check` is green at 7 of 7 and `npm test` at 182 of 182.** Everything below is now live rather than hypothetical, and the Arabic reading steps are the most important items in this document rather than the most skippable, because the Arabic is a developer translation no native speaker has read.

Two checks were done statically when the translation landed, and neither replaces the browser audits:

- Fourteen Arabic keys now carry a literal Latin run, leaving aside placeholders and tags: twelve contain `Court House+`, one contains `English`, one contains `CSV`. So the unisolated-run walk finally has something to find. Every render site was checked by hand. Six are `email.*` keys, which `isolateHtml` and `isolateText` already cover; `confirmation.eventSummary` reaches only the calendar file and `common.siteDescription` only a meta tag, neither of which can isolate anything; the rest were already inside `RichText` or `LtrRun`. Two were not:
  - the CSV button on the interviewer page, wrapped at the same time as this change;
  - `common.otherLanguage`, which renders bare at `page-client.tsx:157` and `interviewer/page-client.tsx:52`. This one predates the translation and is harmless, because "English" is a standalone Latin word with no neutral character beside it to flip, but **the audit will flag it, so expect it rather than chase it.**
- The trailing `+` in `Court House+` is the one character that would flip to the wrong side of the brand name in right-to-left text. `splitLtrRuns` ends a run on `[\p{Script=Latin}0-9%+]`, so the `+` is carried inside the isolated run rather than left outside it. This is why the brand survives inside Arabic prose without a tag.

- [x] `npm run launch-check` is green and `npm test` is green.
- [ ] ~~**Confirm the map link actually renders and points at the right place.**~~ **Retired 2 December 2026: the venue and the map link no longer exist; the equivalent check is steps 7 and 8 of the section at the top, for the Meet link.** The original text: It is deliberately hidden while `venue.mapUrl` is a placeholder, so before the real value arrives its absence is expected and silent. After it lands, open the confirmation screen and the confirmation email and tap the link. It must open the right building. A `maps.app.goo.gl` short link is the safest form.
- [ ] Read the Arabic pages once on a phone for sentences that read wrongly around numbers and times. Every Latin or numeric run is isolated automatically in the emails and in some of the on-screen strings, but not in all of them, and only a human can tell whether the sentence reads right either way.
- [ ] **Re-run all three audits unconditionally once the real Arabic has landed.** `scripts/check-ltr-runs.js`, `scripts/audit-contrast.js` and `scripts/check-overflow.js` are snippets to evaluate in the browser console of each page (foreground the tab and wait for the page to finish loading first), at 360, 768 and 1440 in both locales. This is the first moment the unisolated-run walk means anything: it has only ever run against placeholders and Arabic filler, which contain no Latin. Real translation introduces exactly the thing it looks for: "Court House+", "CSV" or a number left bare in plain message text. A hit is a string whose render site does not isolate its Latin, so the fix is in the code: wrap that site in `<RichText>`, or add the tag to **both** `ar.json` and `en.json` yourself. Do not ask the translator to add a tag — `launch-check` rejects an Arabic string whose tags differ from the English.
- [ ] **Look at the Arabic emails by hand.** The audits only walk `html[lang="ar"] main`, so the Arabic HTML emails (confirmation, cancellation, and the interviewer notification if `INTERVIEWER_LOCALE=ar`) are outside every automated check. Open each in a real mail client and check times, the phone number and the brand sit correctly in the right-to-left text.

## 7a. No sending domain exists yet (as of 25 November 2026)

Resend will deliver only to its own test addresses and the account holder's address until a domain is verified, so
**without one, no applicant receives a confirmation and the interviewer receives no notification.** The portal itself
still works: booking succeeds, the confirmation screen shows the time, date and ~~venue~~ Google Meet link (2 December 2026: the venue was the November event), and the calendar file still
downloads, because every send is best-effort by design.

**The domain does not have to be the client's.** `email.footer` was written for exactly this case: "It was sent on
behalf of Court House+ from a different address, and replying to it reaches the Court House+ team." A domain the
developer owns is enough, and avoids asking a client with no IT background for DNS access two days out.

One registration covers both open problems: `send.<domain>` for Resend, and `booking.<domain>` pointed at Vercel,
which also sidesteps the fixed-line ISP that resets `*.vercel.app` (see 2.2a). Register it the same day; nameserver
propagation for a fresh domain is usually minutes but can run to hours.

**Fallback if no domain is verified by Thursday evening:** launch without applicant email and tell the client plainly
that applicants will see their slot on screen and in the calendar file but will receive nothing by email, and that
there is no self-service lookup if they lose it. That is a decision for Court House+, not a silent degradation.

## 8. Thursday 26 November

- [ ] Venue address, the other client-supplied strings and the Reply-To address are in (all due today; Friday is the weekend).
- [ ] **Calendly go/no-go**, in the afternoon while someone at Court House+ can still be reached. Tell the client in one plain sentence that Calendly is the fallback if the portal is not ready.

## 9. Shutdown

The portal holds applicants' names, emails and phone numbers for a short event (three evenings, 8 to 10 December 2026) and must not outlive it.

- [ ] After the last interview on Thursday 10 December, and before 17 December, **export the data twice**: the CSV from the portal and a database export from Atlas. Hand both to Court House+ and confirm they can open them.
- [x] ~~Agree a deletion date in writing with Court House+ before launch.~~ ~~**Agreed 26 November 2026. Deletion date: Saturday 5 December 2026**, one week after the interviews, shorter than the fortnight originally suggested.~~ **Superseded 2 December 2026: the interviews moved to 8 to 10 December and the deletion date is now Thursday 17 December 2026**, again one week after the last interview. The client gave the date on 2 December; **ask them to confirm it before launch**, because it is printed to every applicant in `booking.fields.privacyNotice` in both languages, which makes it a promise rather than a plan. **Delete on 17 December, and confirm both exports have been received before that date rather than after it.**
- [ ] On 17 December 2026 (the earlier 5 December is superseded), **delete the Atlas cluster** and **delete the Vercel project**, so no copy of the data remains in either service. Revoke the Resend API key, and remove the sending domain if it was created only for this.
- [ ] Discard `INTERVIEWER_PASSWORD` and `SESSION_SECRET`.
