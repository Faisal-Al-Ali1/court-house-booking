import type { Locale } from "@/core/i18n/routing";
import type { Slot } from "@/lib/slots";

export type SlotTimeProps = {
  slot: Pick<Slot, "startMinutes">;
  locale: Locale;
  className?: string;
};
