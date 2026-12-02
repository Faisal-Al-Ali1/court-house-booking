export const EVENT_CONFIG = Object.freeze({
  dates: Object.freeze(["2026-12-08", "2026-12-09", "2026-12-10"] as const),
  timeZone: "Asia/Amman",
  utcOffsetMinutes: 180,
  windows: Object.freeze([Object.freeze(["18:00", "21:00"] as const)]),
  interviewMinutes: 15,
  gapMinutes: 15,
  bookingClosesAt: "2026-12-06T09:00",
});

export type EventDate = (typeof EVENT_CONFIG.dates)[number];
