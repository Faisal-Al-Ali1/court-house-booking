import { useId } from "react";
import { useTranslations } from "next-intl";
import { LtrRun, RichText } from "@/core/new-components/common/ltr-run";
import { SlotTime } from "@/core/new-components/common/slot-time";
import { formatSlotTime } from "@/lib/format-time";
import { eventDates } from "@/lib/slots";
import { SlotButton } from "./slot-button";
import type { SlotGridProps } from "../types/slot-grid-props";

export function SlotGrid({
  slots,
  locale,
  selectedId,
  pending,
  onSelect,
  onBack,
}: SlotGridProps) {
  const t = useTranslations("booking");
  const baseId = useId();
  const availableCount = slots.filter((slot) => !slot.taken && !slot.past).length;
  const selected = slots.find((slot) => slot.id === selectedId);

  return (
    <fieldset className="min-w-0">
      <legend className="text-xl font-bold">{t("grid.legend")}</legend>
      <p className="mt-2 text-sm text-ink-muted">
        <RichText>{t("timeZoneNote")}</RichText>
      </p>
      <p className="mt-2 text-ink-muted">
        {t.rich("grid.available", {
          count: availableCount,
          total: slots.length,
          n: (chunks) => <LtrRun>{chunks}</LtrRun>,
        })}
      </p>

      <div className="mt-5 space-y-6">
        {eventDates().map((date) => {
          const group = slots.filter((slot) => slot.date === date);
          const headingId = `${baseId}-${date}`;

          return (
            <div key={date}>
              <h3
                id={headingId}
                className="text-base font-semibold text-ink-muted"
              >
                <RichText>{t(`dates.${date}`)}</RichText>
              </h3>
              <div
                role="group"
                aria-labelledby={headingId}
                className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4"
              >
                {group.map((slot) => (
                  <SlotButton
                    key={slot.id}
                    slot={slot}
                    locale={locale}
                    selected={slot.id === selectedId}
                    onSelect={onSelect}
                    describedBy={headingId}
                  />
                ))}
              </div>
            </div>
          );
        })}
      </div>

      <div className="mt-6 min-h-6" aria-live="polite">
        {selected ? (
          <>
            <p>
              {t.rich("grid.summary", {
                time: formatSlotTime(selected, locale),
                n: () => (
                  <SlotTime
                    slot={selected}
                    locale={locale}
                    className="font-semibold"
                  />
                ),
              })}
            </p>
            <p className="mt-1 text-ink-muted">
              <RichText>{t(`dates.${selected.date}`)}</RichText>
            </p>
          </>
        ) : (
          <p>
            <RichText>{t("grid.noneSelected")}</RichText>
          </p>
        )}
      </div>

      <div className="mt-4 flex flex-col-reverse gap-3 sm:flex-row sm:items-center">
        {onBack ? (
          <button
            type="button"
            onClick={onBack}
            className="min-h-12 rounded-md border border-rule-strong bg-ground px-6 py-3 text-base font-semibold text-ink"
          >
            {t("grid.back")}
          </button>
        ) : null}
        <button
          type="submit"
          disabled={pending}
          className="min-h-12 rounded-md bg-accent px-6 py-3 text-base font-semibold text-accent-ink disabled:border disabled:border-rule-strong disabled:bg-ground-raised disabled:text-ink-muted"
        >
          {pending ? t("grid.confirming") : t("grid.confirm")}
        </button>
      </div>
    </fieldset>
  );
}
