import { INTERVIEW_RULE_KEYS } from "../../../../lib/interview-rules.ts";
import type { Locale } from "../../../i18n/routing.ts";
import { isolateText } from "../isolate.ts";
import type { SlotFacts } from "../slot-facts.ts";
import type { RenderedEmail, Translate } from "../types.ts";
import { renderHtml, renderText, type EmailContent } from "./layout.ts";

export type ApplicantConfirmationInput = {
  t: Translate;
  locale: Locale;
  name: string;
  facts: SlotFacts;
  meetUrl: string | null;
};

export function renderApplicantConfirmation({
  t,
  locale,
  name,
  facts,
  meetUrl,
}: ApplicantConfirmationInput): RenderedEmail {
  const content: EmailContent = {
    locale,
    heading: t("email.confirmation.heading"),
    paragraphs: [
      t("email.confirmation.greeting", { name }),
      t("email.confirmation.intro"),
      t("email.confirmation.calendar"),
      t("booking.timeZoneNote"),
      t("booking.confirmed.note"),
      ...(meetUrl === null ? [t("confirmation.meetPending")] : []),
    ],
    rows: [
      { label: t("confirmation.timeLabel"), value: facts.time },
      { label: t("confirmation.dateLabel"), value: facts.date },
      { label: t("confirmation.durationLabel"), value: facts.duration },
      { label: t("confirmation.whereLabel"), value: facts.where },
    ],
    links:
      meetUrl === null
        ? []
        : [{ label: t("confirmation.joinMeet"), url: meetUrl }],
    titledList: {
      title: t("confirmation.rulesTitle"),
      items: INTERVIEW_RULE_KEYS.map((key) => t(`confirmation.rules.${key}`)),
    },
    footer: t("email.footer"),
  };
  return {
    subject: isolateText(t("email.confirmation.subject"), locale),
    html: renderHtml(content),
    text: renderText(content),
  };
}
