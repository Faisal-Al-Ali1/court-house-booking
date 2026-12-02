import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { EVENT_CONFIG } from "../core/config/event.ts";

type Locale = "en" | "ar";
type EventCopy = { booking: { dates: Record<string, string> } };

const WEEKDAYS: Readonly<Record<Locale, readonly string[]>> = {
  en: ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"],
  ar: ["الأحد", "الاثنين", "الثلاثاء", "الأربعاء", "الخميس", "الجمعة", "السبت"],
};

const MONTHS: Readonly<Record<Locale, readonly string[]>> = {
  en: [
    "January",
    "February",
    "March",
    "April",
    "May",
    "June",
    "July",
    "August",
    "September",
    "October",
    "November",
    "December",
  ],
  ar: [
    "كانون الثاني",
    "شباط",
    "آذار",
    "نيسان",
    "أيار",
    "حزيران",
    "تموز",
    "آب",
    "أيلول",
    "تشرين الأول",
    "تشرين الثاني",
    "كانون الأول",
  ],
};

function load(locale: Locale): EventCopy {
  const path = new URL(`../../messages/${locale}.json`, import.meta.url);
  return JSON.parse(readFileSync(path, "utf8")) as EventCopy;
}

for (const locale of ["en", "ar"] as const) {
  test(`${locale}: there is exactly one date label per event date`, () => {
    assert.deepEqual(Object.keys(load(locale).booking.dates).sort(), [...EVENT_CONFIG.dates].sort());
  });

  test(`${locale}: each label names the right weekday, day, month and year`, () => {
    for (const date of EVENT_CONFIG.dates) {
      const [year, month, day] = date.split("-").map(Number);
      const weekday = WEEKDAYS[locale][new Date(Date.UTC(year, month - 1, day)).getUTCDay()];
      assert.equal(load(locale).booking.dates[date], `${weekday} ${day} ${MONTHS[locale][month - 1]} ${year}`);
    }
  });
}
