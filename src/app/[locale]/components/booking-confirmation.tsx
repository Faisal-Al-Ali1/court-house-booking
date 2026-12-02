import { useTranslations } from "next-intl";
import { EVENT_CONFIG } from "@/core/config/event";
import { LtrRun, RichText } from "@/core/new-components/common/ltr-run";
import { SlotTime } from "@/core/new-components/common/slot-time";
import { formatSlotTime } from "@/lib/format-time";
import { icsHref } from "@/lib/ics-href";
import { INTERVIEW_RULE_KEYS } from "@/lib/interview-rules";
import type { BookingConfirmationProps } from "../types/booking-confirmation-props";

export function BookingConfirmation({
  slot,
  locale,
  meetUrl,
}: BookingConfirmationProps) {
  const t = useTranslations("booking");
  const c = useTranslations("confirmation");
  const dateLabel = t(`dates.${slot.date}`);

  return (
    <section
      aria-live="polite"
      className="rounded-lg border border-rule bg-ground-raised p-6"
    >
      <h1 className="text-2xl font-bold">{t("confirmed.title")}</h1>
      <p className="mt-3 text-lg font-semibold">
        <RichText>{dateLabel}</RichText>
      </p>
      <p className="mt-1 text-lg">
        {t.rich("confirmed.body", {
          time: formatSlotTime(slot, locale),
          n: () => (
            <SlotTime slot={slot} locale={locale} className="font-semibold" />
          ),
        })}
      </p>

      <dl className="mt-5 grid gap-4 border-t border-rule pt-5">
        <div>
          <dt className="text-sm text-ink-muted">{c("timeLabel")}</dt>
          <dd className="mt-1 text-2xl font-bold">
            <SlotTime slot={slot} locale={locale} />
          </dd>
        </div>
        <div>
          <dt className="text-sm text-ink-muted">{c("dateLabel")}</dt>
          <dd className="mt-1 font-semibold">
            <RichText>{dateLabel}</RichText>
          </dd>
        </div>
        <div>
          <dt className="text-sm text-ink-muted">{c("durationLabel")}</dt>
          <dd className="mt-1 font-semibold">
            {c.rich("duration", {
              minutes: String(EVENT_CONFIG.interviewMinutes),
              n: (chunks) => <LtrRun>{chunks}</LtrRun>,
            })}
          </dd>
        </div>
        <div>
          <dt className="text-sm text-ink-muted">{c("whereLabel")}</dt>
          <dd className="mt-1 font-semibold">
            <RichText>{c("where")}</RichText>
          </dd>
        </div>
      </dl>
      <p className="mt-4 text-sm text-ink-muted">
        <RichText>{t("timeZoneNote")}</RichText>
      </p>

      <div className="mt-6 flex flex-wrap gap-3">
        <a
          href={icsHref(locale, slot.id)}
          download="interview.ics"
          className="inline-flex min-h-12 items-center rounded-md bg-accent px-6 py-3 text-base font-semibold text-accent-ink"
        >
          {c("addToCalendar")}
        </a>
        {meetUrl ? (
          <a
            href={meetUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-12 items-center rounded-md border border-rule-strong bg-ground px-6 py-3 text-base font-semibold text-accent underline underline-offset-4"
          >
            <span>
              <RichText>{c("joinMeet")}</RichText>
            </span>
          </a>
        ) : null}
      </div>
      {meetUrl ? null : (
        <p className="mt-3 font-semibold">
          <RichText>{c("meetPending")}</RichText>
        </p>
      )}
      <p className="mt-3 text-sm text-ink-muted">{c("calendarHint")}</p>
      <section className="mt-5 border-t border-rule pt-5">
        <h2 className="text-lg font-semibold">{c("rulesTitle")}</h2>
        <ul className="mt-3 list-disc space-y-2 ps-5">
          {INTERVIEW_RULE_KEYS.map((key) => (
            <li key={key}>
              <RichText>{c(`rules.${key}`)}</RichText>
            </li>
          ))}
        </ul>
      </section>
      <p className="mt-3 text-ink-muted">{t("confirmed.note")}</p>
    </section>
  );
}
