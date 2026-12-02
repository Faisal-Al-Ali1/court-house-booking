# Interview rules for applicants

**Date:** 2026-12-02
**Status:** approved on 2 December 2026 (wording and placement, in conversation)

## Intent

The interviews are online. Court House+ wants every applicant to know four things before joining: keep the camera on, make sure the microphone is clear, dress appropriately, and check the connection. Applicants should see them where they look just before the interview.

## What is built

A short list under the heading "Before your interview", in both languages, in two places:

- the confirmation screen, below the buttons and above "Please join a few minutes early";
- the applicant's confirmation email, after the Join link.

It is not shown on the booking form, in the cancellation email, in the interviewer's notification or in the calendar file.

## The copy

| Key | English | Arabic |
|---|---|---|
| `confirmation.rulesTitle` | Before your interview | قبل المقابلة |
| `confirmation.rules.camera` | Keep your camera on throughout the interview. | يُرجى إبقاء الكاميرا مفتوحة طوال المقابلة. |
| `confirmation.rules.microphone` | Make sure your microphone is clear. | يُرجى التأكد من وضوح صوت الميكروفون. |
| `confirmation.rules.attire` | Dress appropriately. | يُرجى الالتزام بلباس لائق. |
| `confirmation.rules.connection` | Check your internet connection beforehand. | يُرجى التحقق من اتصالك بالإنترنت قبل الموعد. |

The order is fixed: camera, microphone, attire, connection. The Arabic is a developer translation, approved by the developer and not yet read by Court House+.

## Approaches

- **A list of four message keys rendered in order (chosen).** Each rule is its own string, so one can be reworded or dropped without touching the others, and the email and the screen read the same keys.
- One multi-line string. Rejected: the email's HTML and plain-text parts and the screen would each have to split it, and a translator could change the number of lines in one language only.
- Showing the rules on the booking form as well. Not asked for; they are about the interview, not about booking.

## Constraints

Everything in `CLAUDE.md` applies. Both message files keep identical keys. The email layout gains a way to show a titled list, right-to-left in Arabic, in both its HTML and its plain-text parts. Anyone who booked before this is deployed has an email without the list.

## Left to the builder

The markup and spacing of the list inside the existing visual language, and the name and shape of the email layout's list field.
