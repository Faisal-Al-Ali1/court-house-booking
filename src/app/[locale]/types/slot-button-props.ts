import type { Locale } from "@/core/i18n/routing";
import type { SlotView } from "./slot-view";

export type SlotButtonProps = {
  slot: SlotView;
  locale: Locale;
  selected: boolean;
  onSelect: (slotId: string) => void;
  describedBy?: string;
};
