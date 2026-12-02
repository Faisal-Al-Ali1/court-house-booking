import { formatSlotTime } from "@/lib/format-time";
import { RichText } from "../ltr-run";
import type { SlotTimeProps } from "./slot-time-props";

export function SlotTime({ slot, locale, className }: SlotTimeProps) {
  return (
    <span className={className}>
      <RichText>{formatSlotTime(slot, locale)}</RichText>
    </span>
  );
}
