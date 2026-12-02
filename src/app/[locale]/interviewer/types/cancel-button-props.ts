import type { ScheduleRow } from "./schedule-row";

export type CancelButtonProps = {
  row: ScheduleRow;
  onCancel: (row: ScheduleRow) => void;
  className: string;
};
