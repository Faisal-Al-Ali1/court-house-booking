import { useTranslations } from "next-intl";
import { LtrRun, RichText } from "@/core/new-components/common/ltr-run";
import { SlotTime } from "@/core/new-components/common/slot-time";
import { emailBreakParts } from "@/lib/email-break";
import { dialHref } from "../utils/dial-href";
import type { EventDate } from "@/core/config/event";
import type { CancelButtonProps } from "../types/cancel-button-props";
import type { EmailTextProps } from "../types/email-text-props";
import type { ScheduleRow } from "../types/schedule-row";
import type { ScheduleTableProps } from "../types/schedule-table-props";

const MARK_BASE =
  "inline-flex min-h-10 items-center rounded-md border px-3 text-sm font-semibold disabled:opacity-60";
const MARK_OFF = "border-rule-strong bg-ground text-ink";
const MARK_ON = "border-accent bg-accent text-accent-ink";
const CANCEL =
  "inline-flex min-h-10 items-center rounded-md border border-rule-strong bg-ground px-3 text-sm font-semibold text-accent";

type DayGroup = { date: EventDate; rows: ScheduleRow[] };

function CancelButton({ row, onCancel, className }: CancelButtonProps) {
  const t = useTranslations("interviewer");
  if (!row.applicant) {
    return null;
  }
  return (
    <button
      type="button"
      onClick={() => onCancel(row)}
      aria-label={t("cancel.label", { name: row.applicant.name })}
      className={className}
    >
      {t("cancel.short")}
    </button>
  );
}

function EmailText({ address }: EmailTextProps) {
  const { local, domain } = emailBreakParts(address);
  return (
    <LtrRun>
      {local}
      {domain ? (
        <>
          <wbr />
          {domain}
        </>
      ) : null}
    </LtrRun>
  );
}

function groupByDate(rows: readonly ScheduleRow[]): DayGroup[] {
  const groups: DayGroup[] = [];
  for (const row of rows) {
    const last = groups[groups.length - 1];
    if (last && last.date === row.date) {
      last.rows.push(row);
    } else {
      groups.push({ date: row.date, rows: [row] });
    }
  }
  return groups;
}

export function ScheduleTable({
  rows,
  locale,
  nextSlotId,
  pendingSlotId,
  onCancel,
  onAttendance,
}: ScheduleTableProps) {
  const t = useTranslations("interviewer");
  const dates = useTranslations("booking.dates");

  return (
    <table className="w-full border-separate border-spacing-y-2 text-start">
      <thead className="sr-only">
        <tr>
          <th scope="col">{t("columns.time")}</th>
          <th scope="col">{t("columns.applicant")}</th>
          <th scope="col">{t("columns.action")}</th>
        </tr>
      </thead>
      {groupByDate(rows).map((group, groupIndex) => (
        <tbody key={group.date}>
          <tr>
            <th
              colSpan={3}
              scope="rowgroup"
              className={`px-1 pb-1 text-start text-lg font-bold text-ink ${groupIndex === 0 ? "pt-2" : "pt-6"}`}
            >
              <RichText>{dates(group.date)}</RichText>
            </th>
          </tr>
          {group.rows.map((row) => {
            const isNext = row.slotId === nextSlotId;
            const busy = row.slotId === pendingSlotId;
            const surface = row.applicant
              ? `border-rule bg-ground-raised ${row.past ? "text-ink-muted" : "text-ink"}`
              : "border-rule bg-slot-taken-surface text-slot-taken-ink";
            const edge = isNext ? "border-s-4 border-s-accent" : "";

            return (
              <tr key={row.slotId} aria-current={isNext ? "time" : undefined}>
                <th
                  scope="row"
                  className={`whitespace-nowrap rounded-s-md border-y border-s px-2 py-3 align-top text-start text-base font-semibold sm:px-3 ${surface} ${edge}`}
                >
                  <SlotTime slot={row} locale={locale} />
                </th>
                <td
                  className={`w-full rounded-e-md border-y border-e px-2 py-3 align-top wrap-anywhere sm:rounded-e-none sm:border-e-0 sm:px-3 ${surface}`}
                >
                  {row.applicant ? (
                    <>
                      <div className="font-semibold">
                        <bdi>{row.applicant.name}</bdi>
                      </div>
                      <div className="mt-1 flex flex-col gap-0.5">
                        <a
                          href={`mailto:${row.applicant.email}`}
                          className="inline-flex min-h-6 items-center text-sm underline underline-offset-4"
                        >
                          <EmailText address={row.applicant.email} />
                        </a>
                        <a
                          href={dialHref(row.applicant.phone)}
                          className="inline-flex min-h-6 items-center text-sm underline underline-offset-4"
                        >
                          <LtrRun>{row.applicant.phone}</LtrRun>
                        </a>
                      </div>
                      <div className="mt-3 flex flex-wrap gap-2">
                        <button
                          type="button"
                          disabled={busy}
                          aria-pressed={row.attendance === "arrived"}
                          aria-label={t("attendance.markArrived", {
                            name: row.applicant.name,
                          })}
                          onClick={() =>
                            onAttendance(
                              row,
                              row.attendance === "arrived" ? null : "arrived",
                            )
                          }
                          className={`${MARK_BASE} ${row.attendance === "arrived" ? MARK_ON : MARK_OFF}`}
                        >
                          {t("attendance.arrived")}
                        </button>
                        <button
                          type="button"
                          disabled={busy}
                          aria-pressed={row.attendance === "no-show"}
                          aria-label={t("attendance.markNoShow", {
                            name: row.applicant.name,
                          })}
                          onClick={() =>
                            onAttendance(
                              row,
                              row.attendance === "no-show" ? null : "no-show",
                            )
                          }
                          className={`${MARK_BASE} ${row.attendance === "no-show" ? MARK_ON : MARK_OFF}`}
                        >
                          {t("attendance.noShow")}
                        </button>
                        <CancelButton
                          row={row}
                          onCancel={onCancel}
                          className={`${CANCEL} ms-auto sm:hidden`}
                        />
                      </div>
                    </>
                  ) : (
                    <span className="text-sm">{t("openSlot")}</span>
                  )}
                </td>
                <td
                  className={`hidden rounded-e-md border-y border-e px-2 py-3 align-top text-end sm:table-cell ${surface}`}
                >
                  <CancelButton row={row} onCancel={onCancel} className={CANCEL} />
                </td>
              </tr>
            );
          })}
        </tbody>
      ))}
    </table>
  );
}
