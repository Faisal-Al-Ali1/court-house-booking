import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { EVENT_CONFIG } from "../core/config/event.ts";
import { parseClock } from "./event-time.ts";
import { formatSlotTime } from "./format-time.ts";

type Locale = "en" | "ar";
type EventCopy = {
  booking: {
    intro: string;
    eventRange: string;
    timeZoneNote: string;
    dates: Record<string, string>;
    closesNotice: string;
    closed: { title: string; body: string };
    fullyBooked: { title: string; body: string };
    fields: { privacyNotice: string };
  };
};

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

function stripTags(text: string): string {
  return text.replace(/<[/]?(n|mail)>/g, "");
}

function dateParts(locale: Locale, date: string): string[] {
  const [year, month, day] = date.split("-").map(Number);
  const weekday = WEEKDAYS[locale][new Date(Date.UTC(year, month - 1, day)).getUTCDay()];
  return [`${weekday} ${day}`, MONTHS[locale][month - 1], String(year)];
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

for (const locale of ["en", "ar"] as const) {
  test(`${locale}: the closing sentence and the closed panel agree with the config`, () => {
    const [date, clock] = EVENT_CONFIG.bookingClosesAt.split("T");
    const [year, month, day] = date.split("-").map(Number);
    const weekday = WEEKDAYS[locale][new Date(Date.UTC(year, month - 1, day)).getUTCDay()];
    const time = formatSlotTime({ startMinutes: parseClock(clock) }, locale);
    const notice = load(locale).booking.closesNotice;
    for (const part of [weekday, ` ${day} `, MONTHS[locale][month - 1], String(year), time]) {
      assert.ok(notice.includes(part), `${locale} closesNotice: ${part}`);
    }
    const body = load(locale).booking.closed.body;
    for (const part of [weekday, `<n>${day}</n>`, MONTHS[locale][month - 1], `<n>${year}</n>`, "<mail>{email}</mail>"]) {
      assert.ok(body.includes(part), `${locale} closed.body: ${part}`);
    }
  });

  test(`${locale}: the privacy notice names 17 December 2026`, () => {
    const notice = load(locale).booking.fields.privacyNotice;
    assert.ok(notice.includes(`17 ${MONTHS[locale][11]} 2026`));
    assert.ok(!notice.includes("5 "));
  });
}

for (const locale of ["en", "ar"] as const) {
  test(`${locale}: the introduction, the range and the fully-booked panel name the first and last dates`, () => {
    const booking = load(locale).booking;
    const first = EVENT_CONFIG.dates[0];
    const last = EVENT_CONFIG.dates[EVENT_CONFIG.dates.length - 1];
    for (const [key, text] of [
      ["intro", booking.intro],
      ["eventRange", booking.eventRange],
      ["fullyBooked.body", booking.fullyBooked.body],
    ] as const) {
      const plain = stripTags(text);
      for (const part of [...dateParts(locale, first), ...dateParts(locale, last)]) {
        assert.ok(plain.includes(part), `${locale} ${key}: ${part}`);
      }
    }
  });

  test(`${locale}: the time zone note names the configured offset`, () => {
    const offset = `GMT+${EVENT_CONFIG.utcOffsetMinutes / 60}`;
    assert.ok(load(locale).booking.timeZoneNote.includes(offset), `${locale} timeZoneNote: ${offset}`);
  });
}
