import { useId } from "react";
import { useTranslations } from "next-intl";
import { LtrRun, RichText } from "@/core/new-components/common/ltr-run";
import type { BookingClosedProps } from "../types/booking-closed-props";

export function BookingClosed({ contactEmail }: BookingClosedProps) {
  const t = useTranslations("booking.closed");
  const headingId = useId();

  return (
    <section
      aria-labelledby={headingId}
      className="rounded-lg border border-rule bg-ground-raised p-6"
    >
      <h1 id={headingId} className="text-2xl font-bold">
        {t("title")}
      </h1>
      <p className="mt-3 text-ink-muted">
        {t.rich("body", {
          email: contactEmail,
          n: (chunks) => <LtrRun>{chunks}</LtrRun>,
          mail: (chunks) => (
            <a
              href={`mailto:${contactEmail}`}
              className="font-semibold text-accent underline underline-offset-4"
            >
              <LtrRun>{chunks}</LtrRun>
            </a>
          ),
        })}
      </p>
      <p className="mt-3 text-ink-muted">
        <RichText>{t("alreadyBooked")}</RichText>
      </p>
    </section>
  );
}
