import type { Locale } from "@/core/i18n/routing";
import type { SlotView } from "./slot-view";

export type BookingConfirmationProps = {
  slot: SlotView;
  locale: Locale;
  meetUrl: string | null;
};
