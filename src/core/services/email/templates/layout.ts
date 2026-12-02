import type { Locale } from "../../../i18n/routing.ts";
import { escapeHtml, isolateHtml, isolateText } from "../isolate.ts";
import { EMAIL_LOGO_URL, SITE_NAME } from "../../../constants/site.ts";

export type EmailRow = { label: string; value: string };
export type EmailLink = { label: string; url: string };
export type EmailTitledList = { title: string; items: readonly string[] };

export type EmailContent = {
  locale: Locale;
  heading: string;
  paragraphs: readonly string[];
  rows: readonly EmailRow[];
  links: readonly EmailLink[];
  titledList?: EmailTitledList;
  footer: string;
};

const FONT_STACK = "Tahoma, Arial, sans-serif";

export function renderHtml(content: EmailContent): string {
  const { locale } = content;
  const direction = locale === "ar" ? "rtl" : "ltr";
  const align = locale === "ar" ? "right" : "left";
  const gap = locale === "ar" ? "padding:6px 0 6px 16px" : "padding:6px 16px 6px 0";
  const paragraphs = content.paragraphs
    .map((text) => `<p style="margin:0 0 16px">${isolateHtml(text, locale)}</p>`)
    .join("");
  const rows = content.rows
    .map(
      (row) =>
        `<tr><td style="${gap};color:#555;vertical-align:top;text-align:${align}">${isolateHtml(row.label, locale)}</td><td style="padding:6px 0;font-weight:bold;text-align:${align}">${isolateHtml(row.value, locale)}</td></tr>`,
    )
    .join("");
  const table = rows
    ? `<table role="presentation" dir="${direction}" style="border-collapse:collapse;margin:8px 0 16px">${rows}</table>`
    : "";
  const links = content.links
    .map(
      (link) =>
        `<p style="margin:16px 0 0"><a href="${escapeHtml(link.url)}">${isolateHtml(link.label, locale)}</a></p>`,
    )
    .join("");
  const listPadding = locale === "ar" ? "padding:0 24px 0 0" : "padding:0 0 0 24px";
  const titledList = content.titledList
    ? `<p style="margin:24px 0 8px;font-weight:bold">${isolateHtml(content.titledList.title, locale)}</p><ul dir="${direction}" style="margin:0;${listPadding};text-align:${align}">${content.titledList.items
        .map((item) => `<li style="margin:0 0 6px">${isolateHtml(item, locale)}</li>`)
        .join("")}</ul>`
    : "";
  const logo = `<p style="margin:0 0 20px;text-align:${align}"><img src="${escapeHtml(EMAIL_LOGO_URL)}" dir="ltr" alt="${escapeHtml(SITE_NAME)}" width="200" height="54" style="border:0;max-width:200px;height:auto"></p>`;
  return [
    "<!doctype html>",
    `<html lang="${locale}" dir="${direction}">`,
    '<head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"></head>',
    `<body style="margin:0;padding:24px;font-family:${FONT_STACK};font-size:16px;line-height:1.6;color:#111;text-align:${align}">`,
    `<div dir="${direction}" style="max-width:560px;margin:0 auto;text-align:${align}">`,
    logo,
    `<h1 style="margin:0 0 16px;font-size:22px">${isolateHtml(content.heading, locale)}</h1>`,
    paragraphs,
    table,
    links,
    titledList,
    `<p style="margin:24px 0 0;padding-top:16px;border-top:1px solid #ddd;font-size:13px;color:#555">${isolateHtml(content.footer, locale)}</p>`,
    "</div>",
    "</body>",
    "</html>",
  ].join("");
}

export function renderText(content: EmailContent): string {
  const { locale } = content;
  const blocks: string[] = [isolateText(content.heading, locale)];
  blocks.push(...content.paragraphs.map((text) => isolateText(text, locale)));
  if (content.rows.length > 0) {
    blocks.push(
      content.rows
        .map((row) => isolateText(`${row.label}: ${row.value}`, locale))
        .join("\n"),
    );
  }
  for (const link of content.links) {
    blocks.push(`${isolateText(link.label, locale)}\n${link.url}`);
  }
  if (content.titledList) {
    blocks.push(
      [
        isolateText(content.titledList.title, locale),
        ...content.titledList.items.map((item) => `- ${isolateText(item, locale)}`),
      ].join("\n"),
    );
  }
  blocks.push(isolateText(content.footer, locale));
  return blocks.join("\n\n");
}
