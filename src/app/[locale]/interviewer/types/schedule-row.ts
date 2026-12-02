import type { EventDate } from "@/core/config/event";
import type { Attendance } from "@/repositories/bookings";

export type ScheduleRow = {
  slotId: string;
  date: EventDate;
  startMinutes: number;
  past: boolean;
  started: boolean;
  attendance: Attendance | null;
  applicant: { name: string; email: string; phone: string } | null;
};
