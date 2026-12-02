# Copy needed from Court House+

**Update, 2 December 2026: the interviews moved online, over three evenings, and some of the Arabic has not been read by Court House+.** The November Arabic was read and approved on 26 November 2026. The strings listed below were added or reworded by the developer for the move online, **in Arabic and English, and have not been read by anyone at Court House+.** They need the same reading before launch. **This does not mean everything not listed here was approved.** The tables below are the November request, not a complete list of the portal's strings, and `messages/en.json` and `messages/ar.json` are the authority for the current text. Two strings in the tables had their wording changed on 25 November 2026, the day before the 26 November approval, without the table being updated, so **whether the reviewer read the old or the new wording is not recorded**: `booking.fields.consent` and `booking.errors.consentRequired` (rows 11 and 38). Court House+ should confirm both.

What changed for the applicant: eighteen online slots over Tuesday 8, Wednesday 9 and Thursday 10 December 2026, from 6:00 PM to 9:00 PM Amman time; a Google Meet link instead of a venue; booking closes on Sunday 6 December 2026 at 9:00 AM; the details are deleted on 17 December 2026. The venue, the map link and the morning, evening and break labels are gone, and their rows in the tables below are struck through.

**Added in this change** (new keys, all in the new section "Added 2 December 2026" at the end of the tables):

- `booking.dates.2026-12-08`, `booking.dates.2026-12-09`, `booking.dates.2026-12-10`
- `booking.eventRange`, `booking.closesNotice`, `booking.timeZoneNote`
- `booking.closed.title`, `booking.closed.body`, `booking.errors.bookingClosed`
- `confirmation.whereLabel`, `confirmation.where`, `confirmation.joinMeet`, `confirmation.meetPending`, `confirmation.calendarLocation`, `confirmation.calendarJoin`

**Reworded in this change** (the row in the tables below shows the new English):

- `booking.intro`, `booking.fields.privacyNotice` (now names 17 December 2026), `booking.fullyBooked.body`, `booking.confirmed.note`
- `email.confirmation.intro`, `email.notification.subject`
- `interviewer.noneUpcoming`, `interviewer.walkIn.open`, `interviewer.walkIn.title`, and the dashboard attendance wording: `interviewer.attendance.arrived`, `interviewer.attendance.markArrived`, `interviewer.stats.arrived` (the English changed from "Arrived" to "Attended")

**Changed again on 2 December 2026, after the branch review** (also not read by anyone at Court House+; the rows below show the current English):

- `booking.closesNotice`: now ends "at 9:00 AM Amman time", so the closing time carries its time zone on step 1 too.
- `booking.closed.alreadyBooked` (new): a line on the closed panel telling a booked applicant on another device that their Google Meet link is in the confirmation email and the calendar file.
- `interviewer.walkIn.added`: no longer claims the email was sent, because it is sent after the response; it now asks the interviewer to send the link by hand if the email does not arrive.
- `email.confirmation.intro`, **Arabic only**: reworded so it cannot be read as "your interview was confirmed online". The English is unchanged.
- `confirmation.rulesTitle`, `confirmation.rules.camera`, `confirmation.rules.microphone`, `confirmation.rules.attire`, `confirmation.rules.connection` (new): the interview rules shown on the confirmation screen and in the confirmation email, in the table at the end.

**Removed:** the whole `venue` object, `booking.eventDate`, `booking.grid.morning`, `booking.grid.evening`, `booking.grid.break`, `confirmation.venueLabel`, `confirmation.openMap`.

**Open items for Court House+, none of which blocks the build:**

1. **The Google Meet link itself.** The client will hand the developer the Court House+ Google account so the developer can create it; **that has not happened yet.** It has to be created from the account the interviewer will use during the interviews, because only the creator of a meeting on a personal Google account can admit people who ask to join. See the launch steps in `docs/deploy-checklist.md`.
2. **Whether one shared link stays.** If they want a link per applicant, that is a separate piece of work and should be decided before launch, not after applicants hold the shared one.
3. **Confirmation of the 9:00 AM closing hour and the 17 December deletion date**, since both are printed to applicants.

The rest of this document is the November record.

**Status, 25 November 2026: the copy has landed and `npm run launch-check` is green, 7 of 7.** Court House+ supplied the venue address, declined to write a data-protection notice, and asked the developer to translate the Arabic rather than supply it. The rest of this document is kept as the record of what was asked for and what each string is for, which is what a reviewer needs.

## What still needs a human

**Updated 26 November 2026. The Arabic has been reviewed and the outstanding answers are in.**

1. ~~**The Arabic is a developer translation.**~~ **Reviewed and approved on 26 November 2026.** The strings were
   read and accepted. Note what that review did and did not cover: it was a reading of the copy, not of a
   rendered email, so the confirmation and cancellation messages should still be looked at once as they arrive
   in a real inbox, with the logo, the right-to-left layout and the calendar attachment in place.
2. **The data-protection notice is a promise Court House+ has to honour.** It now reads that the details are
   used only for the interview, seen only by the interview team, and ~~**deleted on 5 December 2026**~~ **deleted on 17 December 2026** (changed 2 December 2026; the new wording has not been read by Court House+).
3. ~~**The deletion date is unagreed.**~~ ~~**Agreed 26 November 2026: 5 December 2026**~~ (**superseded 2 December 2026 by 17 December 2026, awaiting the client's confirmation**), one week after the
   interviews, chosen to leave room to chase anything missing. It is written into the privacy notice in both
   languages and into the shutdown step of `docs/deploy-checklist.md`. **Someone has to actually do it on the
   day** — the sentence shown to applicants is now a commitment, not an intention.
4. **Question 1 below is still open** and costs nothing to leave: the brand stays in Latin letters in both
   languages until Court House+ say otherwise.

## Questions to settle first

1. **Does Court House+ have an Arabic organisation name?** Or does the brand stay in Latin letters, "Court House+", in both languages? Today it is Latin in both.
2. ~~**Which language should the interviewer's notification emails use?**~~ **Answered 26 November 2026: it does not matter, the interviewers read both.** Left at `INTERVIEWER_LOCALE=en`, which is also what the deploy checklist records.
3. ~~**The venue map link.**~~ **Received 25 November 2026:** `https://maps.app.goo.gl/PNArbbvxCSwE6quZ7`, which resolves to `Vbc | KHBP | Bldg0` at 31.9721859, 35.8354429 in Amman. It is live in both message files. Court House+ described this as the initial address, so **confirm it has not moved before the link is sent to applicants.**
4. ~~**The venue name and address.**~~ **Received 25 November 2026:** given as "King Hussein Business Park Building 0", or `Vbc | KHBP | Bldg0`, with the same to be used in Arabic. Live now as `King Hussein Business Park, Building 0, Amman` and `مجمع الملك حسين للأعمال، مبنى 0، عمّان`. **"Amman" is the developer's addition**, taken from the map link's own coordinates (31.9721859, 35.8354429), so that the calendar file and both emails carry a city. The pin name `Vbc | KHBP | Bldg0` was deliberately left out of the printed address: the map link beside it already carries that name, and it is not a thing to show an applicant. `venue.name` stays the brand in both languages, so the confirmation screen reads "Court House+" on the line above the address.
5. ~~**The Reply-To address.**~~ **Confirmed correct on 26 November 2026.** `MAIL_REPLY_TO` as already configured is the right address, so the developer's assumption stands.
6. ~~**Where should a 31st applicant be pointed?**~~ **Answered 26 November 2026: to the Reply-To address.** The fully-booked screen now prints that address as a `mailto:` link, fed from `MAIL_REPLY_TO` so it can never drift from the address applicants reply to. A launch-gate test fails if that screen ever loses its `{email}` placeholder, because it is the only thing a 31st applicant sees.

## ~~Required:~~ Resolved differently: the data-protection notice

**25 November 2026. Court House+ said they have no terms and conditions, and asked instead for the checkbox to confirm that the applicant's own details are correct.** That is done, and it changes what the checkbox means:

- `booking.fields.consent` now reads "I confirm that all the details I have entered are correct." It no longer records any agreement about data protection.
- `booking.fields.privacyNotice`, the line under the checkbox, now states plainly what happens to the data: "Your name, email address and phone number are used only to arrange and run your interview, and are seen only by the Court House+ interview team."
- `booking.errors.consentRequired` was reworded to match.

**Two things follow, and both belong to Court House+.** That sentence is a promise made to every applicant: the details are used only for the interview, and nobody outside the interview team sees them. If they will in fact go further than that, the sentence is wrong and has to change before launch. And it promises no deletion date on purpose, because none has been agreed; once one is, it belongs in that sentence.

The fuller notice below is what the design called for and was not adopted. It is kept because the substance is still accurate and still worth sending if a proper notice is wanted later.

The consent checkbox (`booking.fields.consent`) says applicants agree to the use of their details "as set out in the data-protection notice". That notice does not exist yet and must be written and approved, in Arabic and English. The substance is already decided; the client only needs to approve the wording. It must say:

- **Who collects the data:** Court House+, as the organisation running the interviews.
- **Who holds it:** a developer contracted by Court House+ holds it on Court House+'s behalf, in a hosted database, for the length of the event.
- **What is collected:** full name, email address and phone number, and the chosen interview time.
- **What it is used for:** only to arrange and run the interview (confirmation and cancellation emails, the interviewer's schedule), and for nothing else.
- **When it is deleted:** after the event, once the data has been handed to Court House+. State the date once it is agreed (see the shutdown step in `docs/deploy-checklist.md`).
- **A contact:** where an applicant can ask about their data (the Reply-To address is the natural choice).

English sketch for approval:

> Court House+ collects your name, email address and phone number to arrange and run your interview. The details are held for Court House+ by a contracted developer, are used only for this purpose, and are deleted after the event on [date]. To ask about your details, contact [address].

The notice is shown directly under the consent checkbox from the message key `booking.fields.privacyNotice`, which holds a placeholder today. When the approved wording arrives it is a message-file edit in `ar.json` and `en.json` and nothing more. (The checkbox sentence, `booking.fields.consent`, can stay as it is.)

## ~~Venue~~ (received 25 November 2026; removed 2 December 2026)

**The portal no longer has a venue: the interviews are online. The whole `venue` object left both message files on 2 December 2026, and the rows below are history.**

| Key | English now | Where it appears |
|---|---|---|
| ~~`venue.name`~~ | Court House+ | Confirmation screen, both emails to the applicant, and the calendar file |
| ~~`venue.address`~~ | King Hussein Business Park, Building 0, Amman (received) | Confirmation screen, both emails to the applicant, and the calendar file |
| ~~`venue.mapUrl`~~ | `https://maps.app.goo.gl/PNArbbvxCSwE6quZ7` (received) | Confirmation screen, both emails to the applicant, and the calendar file |

Each of these is needed in Arabic (`messages/ar.json`) and in English (`messages/en.json`).

## Arabic strings, translated by the developer 25 November 2026 (97 at the time)

**This table is the record of the November request, not a list of everything the portal now says.** It does not include every string in the message files (for example the dashboard's attendance and walk-in strings, the sign-out and password-toggle labels, the error page and `common.siteName`), some of which were never given rows. `messages/en.json` and `messages/ar.json` are the authority for the current text. The count of 97 below is the November count, kept as history.

**In November, all 97 of these were live in `messages/ar.json` and were written by the developer, not by Court House+** (the Arabic was then read and approved on 26 November 2026, except as noted at the top). What follows was the request; it is kept because it still says what each string is for and where it is seen, which is exactly what a reviewer needs. Read the Arabic against the English and correct whatever reads wrongly.

Translate the English text. Strings are grouped by where the applicant or interviewer sees them. Where a string contains `{name}`, `{time}`, `{count}` and similar in curly braces, keep them exactly as written and place them where the Arabic grammar wants them; the portal fills them in.

**Tags: keep the ones that are there, and add none.** A few English strings contain tags such as `<n>...</n>`, `<who>...</who>` or `<call>...</call>`. Keep every tag that appears in the English text exactly as it is, and move it to wherever the Arabic grammar wants it. **Do not add a tag to a string that has none in English, and do not drop one that the English has.** Before launch the portal compares the Arabic file against the English one and refuses to start if any string's tags differ, so a tag added or lost in translation stops the launch rather than reaching a page. Latin text and digits are isolated automatically in every email, and in some of the strings shown on screen, but not in all of them: if an Arabic sentence reads badly because of a Latin word or a number sitting inside it, leave a note beside that string for the developer instead of adding a tag.

Exactly ten strings carry tags. They are marked **[TAGS]** in the tables below: `booking.stepOf`, `booking.grid.available`, `booking.grid.summary`, `booking.confirmed.body`, `confirmation.duration`, `interviewer.booked`, `interviewer.cancel.body`, `interviewer.cancel.notified`, `interviewer.cancel.notNotified` and `interviewer.cancel.gone`. In those ten the Arabic must end up with exactly the tags the English has — the same kinds, the same number of each — placed wherever the Arabic grammar wants them. Nothing more, nothing fewer, in these ten as in every other string.

### Every page (site metadata or navigation)

| # | Key | English text |
|---|---|---|
| 1 | `common.siteDescription` | Book your interview slot with Court House+. |

### Booking page header and step indicator

| # | Key | English text |
|---|---|---|
| 2 | `booking.intro` | **Reworded 2 December 2026, not read by Court House+:** Choose a 15-minute online interview slot between Tuesday 8 and Thursday 10 December 2026. |
| 3 | ~~`booking.eventDate`~~ | ~~Saturday 28 November 2026~~ **Removed 2 December 2026**, replaced by `booking.eventRange` |
| 4 | `booking.stepOf` **[TAGS]** | `Step <n>{current}</n> of <n>{total}</n>` |
| 5 | `booking.stepDetails` | Your details |
| 6 | `booking.stepSlot` | Choose a time |
| 7 | `booking.loadFailed` | We could not load the available times. Please refresh the page. |

### Step 1, the applicant details form

| # | Key | English text |
|---|---|---|
| 8 | `booking.fields.name` | Full name |
| 9 | `booking.fields.email` | Email address |
| 10 | `booking.fields.phone` | Phone number |
| 11 | `booking.fields.consent` | **Wording changed 25 November 2026 (commit `2d2c1f1`), the day before the 26 November approval; this row was not updated then, so which wording was read is not recorded. Court House+ to confirm.** Now: I confirm that all the details I have entered are correct. ~~I agree that Court House+ may use these details to arrange and run my interview, as set out in the data-protection notice.~~ |
| - | `booking.fields.privacyNotice` | The data-protection notice (see the required section above); shown under the consent checkbox. **Reworded 2 December 2026, not read by Court House+:** it now ends "They are deleted on 17 December 2026." |
| 12 | `booking.fields.continue` | Choose a time |

### Step 2, the time-slot picker

| # | Key | English text |
|---|---|---|
| 13 | `booking.grid.legend` | Interview times |
| 14 | ~~`booking.grid.morning`~~ | ~~Morning~~ **Removed 2 December 2026** |
| 15 | ~~`booking.grid.evening`~~ | ~~Evening~~ **Removed 2 December 2026** |
| 16 | ~~`booking.grid.break`~~ | ~~Break~~ **Removed 2 December 2026** |
| 17 | `booking.grid.available` **[TAGS]** | `<n>{count}</n> of <n>{total}</n> times available` |
| 18 | `booking.grid.taken` | Taken |
| 19 | `booking.grid.past` | Passed |
| 20 | `booking.grid.selected` | Selected |
| 21 | `booking.grid.summary` **[TAGS]** | `Your slot: <n>{time}</n>` |
| 22 | `booking.grid.noneSelected` | Select a time to continue. |
| 23 | `booking.grid.back` | Edit my details |
| 24 | `booking.grid.confirm` | Confirm booking |
| 25 | `booking.grid.confirming` | Confirming… |

### Confirmation screen after booking

| # | Key | English text |
|---|---|---|
| 26 | `booking.confirmed.title` | You are booked |
| 27 | `booking.confirmed.body` **[TAGS]** | `Your interview starts at <n>{time}</n>.` |
| 28 | `booking.confirmed.note` | **Reworded 2 December 2026, not read by Court House+:** Please join a few minutes early. |

### Page shown when every slot is taken

| # | Key | English text |
|---|---|---|
| 29 | `booking.fullyBooked.title` | All interview slots are taken |
| 30 | `booking.fullyBooked.body` | **Reworded 2 December 2026, not read by Court House+:** `Every time between Tuesday <n>8</n> and Thursday <n>10</n> December <n>2026</n> has been booked or has passed. If you still need an interview, please email <mail>{email}</mail>.` (The `<mail>` tag and the email wording are from 26 November; the dates are new.) |

### Inline error message on the booking form

| # | Key | English text |
|---|---|---|
| 31 | `booking.errors.nameRequired` | Please enter your full name. |
| 32 | `booking.errors.nameTooLong` | Name is too long (120 characters maximum). |
| 33 | `booking.errors.emailInvalid` | Please enter a valid email address. |
| 34 | `booking.errors.phoneRequired` | Please enter a valid phone number. |
| 35 | `booking.errors.phoneTooLong` | Phone number is too long (24 characters maximum). |
| 36 | `booking.errors.slotInvalid` | Please choose a valid interview slot. |
| 37 | `booking.errors.slotPast` | That slot is no longer available. Please choose another. |
| 38 | `booking.errors.consentRequired` | **Wording changed 25 November 2026 (commit `2d2c1f1`), the day before the 26 November approval; this row was not updated then, so which wording was read is not recorded. Court House+ to confirm.** Now: Please confirm that your details are correct to continue. ~~Please agree to the use of your details to continue.~~ |
| 39 | `booking.errors.slotTaken` | Sorry, that slot has just been taken. Please choose another. |
| 40 | `booking.errors.alreadyBooked` | This email address already has a booking. |
| 41 | `booking.errors.unexpected` | Something went wrong. Please try again. |

### Confirmation screen and the calendar file

| # | Key | English text |
|---|---|---|
| 42 | `confirmation.eventSummary` | Court House+ interview |
| 43 | `confirmation.dateLabel` | Date |
| 44 | `confirmation.durationLabel` | Duration |
| 45 | `confirmation.duration` **[TAGS]** | `<n>{minutes}</n> minutes` |
| 46 | ~~`confirmation.venueLabel`~~ | ~~Venue~~ **Removed 2 December 2026**, replaced by `confirmation.whereLabel` |
| 47 | ~~`confirmation.openMap`~~ | ~~Open in maps~~ **Removed 2 December 2026**, replaced by `confirmation.joinMeet` |
| 48 | `confirmation.addToCalendar` | Add to calendar |
| 49 | `confirmation.calendarHint` | Downloads a calendar file you can open on your phone or computer. |
| 50 | `confirmation.timeLabel` | Time |

### Footer or detail row of the emails sent to applicants

| # | Key | English text |
|---|---|---|
| 51 | `email.durationValue` | {minutes} minutes |
| 52 | `email.footer` | You received this message because you applied to Court House+. It was sent on behalf of Court House+ from a different address, and replying to it reaches the Court House+ team. |

### Email sent to the applicant when they book

| # | Key | English text |
|---|---|---|
| 53 | `email.confirmation.subject` | Your Court House+ interview is booked |
| 54 | `email.confirmation.heading` | You are booked |
| 55 | `email.confirmation.greeting` | Hello {name}, |
| 56 | `email.confirmation.intro` | **Reworded 2 December 2026, not read by Court House+:** Your online interview with Court House+ is confirmed. These are the details. (The Arabic was reworded again later the same day; the English did not change.) |
| 57 | `email.confirmation.calendar` | A calendar file is attached so you can add the interview to your calendar. |

### Email sent to the interviewer for each new booking

| # | Key | English text |
|---|---|---|
| 58 | `email.notification.subject` | **Reworded 2 December 2026, not read by Court House+:** New interview booking: {date}, {time} |
| 59 | `email.notification.heading` | New interview booking |
| 60 | `email.notification.intro` | An applicant has booked an interview slot. |
| 61 | `email.notification.nameLabel` | Name |
| 62 | `email.notification.emailLabel` | Email address |
| 63 | `email.notification.phoneLabel` | Phone number |
| 64 | `email.notification.footer` | Sent automatically by the Court House+ booking portal. |

### Email sent to the applicant when the interviewer cancels

| # | Key | English text |
|---|---|---|
| 65 | `email.cancellation.subject` | Your Court House+ interview has been cancelled |
| 66 | `email.cancellation.heading` | Your interview is cancelled |
| 67 | `email.cancellation.greeting` | Hello {name}, |
| 68 | `email.cancellation.intro` | Your interview slot has been released and is no longer booked. The time below is no longer valid. |
| 69 | `email.cancellation.rebook` | If you would like another time, please contact Court House+ or book again if times are still available. |

### Interviewer sign-in page

| # | Key | English text |
|---|---|---|
| 70 | `interviewer.signIn.title` | Interviewer sign-in |
| 71 | `interviewer.signIn.intro` | Enter the interviewer password to see the schedule. |
| 72 | `interviewer.signIn.passwordLabel` | Password |
| 73 | `interviewer.signIn.submit` | Sign in |
| 74 | `interviewer.signIn.submitting` | Signing in… |
| 75 | `interviewer.signIn.wrong` | That password is not right. Please try again. |
| 76 | `interviewer.signIn.unavailable` | Sign-in is not available right now. Please tell the site administrator. |

### Interviewer schedule page

| # | Key | English text |
|---|---|---|
| 77 | `interviewer.title` | Interview schedule |
| 78 | `interviewer.booked` **[TAGS]** | `<n>{booked}</n> of <n>{total}</n> booked` |
| 79 | `interviewer.nextUp` | Up next |
| 80 | `interviewer.noneUpcoming` | **Reworded 2 December 2026, not read by Court House+:** No more interviews booked. |
| 81 | `interviewer.openSlot` | Open |
| 82 | `interviewer.export` | Download CSV |
| 83 | `interviewer.loadFailed` | We could not load the schedule. Please refresh the page. |
| 84 | `interviewer.columns.time` | Time |
| 85 | `interviewer.columns.applicant` | Applicant |
| 86 | `interviewer.columns.action` | Action |

### Interviewer schedule, cancel dialog and result banners

| # | Key | English text |
|---|---|---|
| 87 | `interviewer.cancel.label` | Cancel the booking for {name} |
| 88 | `interviewer.cancel.title` | Cancel this booking? |
| 89 | `interviewer.cancel.body` **[TAGS]** | `<who>{name}</who> at <n>{time}</n> will be cancelled and emailed. This cannot be undone.` |
| 90 | `interviewer.cancel.keep` | Keep booking |
| 91 | `interviewer.cancel.confirm` | Cancel booking |
| 92 | `interviewer.cancel.confirming` | Cancelling… |
| 93 | `interviewer.cancel.failed` | The booking could not be cancelled. Please try again. |
| 94 | `interviewer.cancel.notified` **[TAGS]** | `Slot freed. <who>{name}</who> has been emailed.` |
| 95 | `interviewer.cancel.notNotified` **[TAGS]** | `Slot freed, but we could not email <who>{name}</who>. Please contact them on <call>{phone}</call>.` |
| 96 | `interviewer.cancel.dismiss` | Dismiss |
| 97 | `interviewer.cancel.gone` **[TAGS]** | `The booking for <who>{name}</who> was already cancelled.` |

## Added 2 December 2026: not read by Court House+

These keys are new, written by the developer in Arabic and English for the move online. Read the Arabic against the English and correct whatever reads wrongly. The date labels use the Levantine month names already approved in November. Keep any tag a string has and add none, as described above. Most of these carry no tags even where they contain a number: the date labels, `booking.eventRange`, `booking.closesNotice` and `booking.timeZoneNote` have none, and neither has the reworded `booking.intro`. In this table only `booking.closed.body` carries tags (`<n>` and `<mail>`).

| Key | English text |
|---|---|
| `booking.dates.2026-12-08` | Tuesday 8 December 2026 |
| `booking.dates.2026-12-09` | Wednesday 9 December 2026 |
| `booking.dates.2026-12-10` | Thursday 10 December 2026 |
| `booking.eventRange` | Tuesday 8 to Thursday 10 December 2026 |
| `booking.closesNotice` | Booking closes on Sunday 6 December 2026 at 9:00 AM Amman time. (Reworded later on 2 December 2026; "Amman time" was added.) |
| `booking.timeZoneNote` | All times are Amman time (GMT+3). |
| `booking.closed.title` | Booking is closed |
| `booking.closed.body` | `Booking closed on Sunday <n>6</n> December <n>2026</n>. If you still need an interview, please email <mail>{email}</mail>.` |
| `booking.closed.alreadyBooked` | Already booked? Your Google Meet link is in your confirmation email and calendar file. (Added later on 2 December 2026.) |
| `booking.errors.bookingClosed` | Booking is closed. |
| `confirmation.whereLabel` | Where |
| `confirmation.where` | Online, on Google Meet |
| `confirmation.joinMeet` | Join on Google Meet |
| `confirmation.meetPending` | Your Google Meet link will be sent to you by email before your interview. |
| `confirmation.calendarLocation` | Google Meet |
| `confirmation.calendarJoin` | Join on Google Meet: {url} |
| `confirmation.rulesTitle` | Before your interview (Added later on 2 December 2026, with the four rules below; shown on the confirmation screen and in the confirmation email.) |
| `confirmation.rules.camera` | Keep your camera on throughout the interview. (Added later on 2 December 2026.) |
| `confirmation.rules.microphone` | Make sure your microphone is clear. (Added later on 2 December 2026.) |
| `confirmation.rules.attire` | Dress appropriately. (Added later on 2 December 2026.) |
| `confirmation.rules.connection` | Check your internet connection beforehand. (Added later on 2 December 2026.) |

Also reworded on 2 December 2026, not new keys and so not in the table above, with the new English: `interviewer.walkIn.open` ("Add an applicant", was "Add a walk-in"), `interviewer.walkIn.title` ("Add an applicant", was "Add a walk-in"), `interviewer.attendance.arrived` ("Attended", was "Arrived"), `interviewer.attendance.markArrived` ("Mark {name} as attended") and `interviewer.stats.arrived` ("Attended", was "Arrived"). The stored attendance values and the CSV column values did not change. Reworded later the same day: `interviewer.walkIn.added` ("The applicant was added. A confirmation email with the Google Meet link is being sent; if it does not reach them, send them the link yourself.", was "The applicant was added and sent a confirmation email.").

## Arabic that is not in the messages file

The 404 page (`src/app/not-found.tsx`) has no translation provider, so its Arabic is written in the source. It was drafted by the developer and has not been reviewed by a native speaker. Please approve or correct:

- الصفحة غير موجودة
- الصفحة المطلوبة غير موجودة أو تم نقلها.
- العودة إلى الصفحة الرئيسية

~~Every Arabic string in the messages file is now in this same position: drafted by the developer, read by nobody else.~~ **Superseded 2 December 2026:** that was true on 25 November. Court House+ read and approved the November Arabic on 26 November 2026; the strings added or reworded on 2 December 2026, listed at the top of this document, have not been read by anyone at Court House+. Those deserve a careful read rather than a glance.
