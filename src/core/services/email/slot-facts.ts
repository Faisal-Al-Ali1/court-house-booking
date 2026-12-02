import { EVENT_CONFIG } from "../../config/event.ts";
import { formatSlotTime } from "../../../lib/format-time.ts";
import { generateSlots } from "../../../lib/slots.ts";
import type { Locale } from "../../i18n/routing.ts";
import type { Translate } from "./types.ts";

export type SlotFacts = {
  date: string;
  time: string;
  duration: string;
  where: string;
};

export function buildSlotFacts(
  t: Translate,
  slotId: string,
  locale: Locale,
): SlotFacts {
  const slot = generateSlots().find((candidate) => candidate.id === slotId);
  if (!slot) {
    throw new Error(`Unknown slot: ${slotId}`);
  }
  return {
    date: t(`booking.dates.${slot.date}`),
    time: formatSlotTime(slot, locale),
    duration: t("email.durationValue", {
      minutes: String(EVENT_CONFIG.interviewMinutes),
    }),
    where: t("confirmation.where"),
  };
}
