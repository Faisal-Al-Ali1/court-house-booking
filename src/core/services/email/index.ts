import {
  createResendTransport,
  readInterviewerEmail,
  readInterviewerLocale,
  readMailConfig,
} from "./client.ts";
import { readMeetUrl } from "../../../lib/meet-url.ts";
import { createEmailSenders } from "./send-booking-emails.ts";
import { translatorFor } from "./translator.ts";

const senders = createEmailSenders({
  transport: createResendTransport(),
  readConfig: () => readMailConfig(),
  readInterviewerEmail: () => readInterviewerEmail(),
  readInterviewerLocale: () => readInterviewerLocale(),
  readMeetUrl: () => readMeetUrl(),
  translatorFor,
});

export const {
  sendBookingConfirmation,
  sendInterviewerNotification,
  sendCancellation,
} = senders;
