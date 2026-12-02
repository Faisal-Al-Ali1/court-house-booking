import { test } from "node:test";
import assert from "node:assert/strict";
import { renderHtml, renderText } from "./templates/layout.ts";
import { SITE_NAME } from "../../constants/site.ts";

const content = {
  locale: "ar",
  heading: "heading",
  paragraphs: ["body"],
  rows: [],
  links: [],
  footer: "footer",
} as const;

test("the html email leads with the brand logo at an absolute url", () => {
  const html = renderHtml(content);
  assert.match(html, /<img[^>]+src="https?:\/\/[^"]+\.png"/);
});

test("the logo falls back to the brand name when images are blocked", () => {
  const html = renderHtml(content);
  assert.match(html, /<img[^>]+alt="Court House\+"/);
  assert.equal(SITE_NAME, "Court House+");
});

test("in Arabic the logo's fallback text keeps the plus sign after the name", () => {
  const html = renderHtml(content);
  const image = html.match(/<img[^>]*>/)?.[0] ?? "";
  assert.match(image, /\sdir="ltr"/);
});

test("the plain-text email carries no image markup", () => {
  assert.equal(renderText(content).includes("<img"), false);
});

test("a layout with no list renders no list", () => {
  assert.equal(renderHtml(content).includes("<ul"), false);
  assert.equal(renderHtml({ ...content, locale: "en" }).includes("<ul"), false);
  assert.equal(renderText(content).includes("\n- "), false);
});

const titledList = { title: "list title", items: ["first item", "second item"] };

test("a titled list sits after the links and before the footer, bulleted on the reading side", () => {
  const link = { label: "link label", url: "https://example.com/" };
  const ar = renderHtml({ ...content, links: [link], titledList });
  const en = renderHtml({ ...content, locale: "en", links: [link], titledList });
  for (const html of [ar, en]) {
    const order = ["link label", "list title", "<ul", "first item", "second item", "</ul>", "footer"].map((part) => html.indexOf(part));
    assert.ok(order.every((at, index) => at >= 0 && (index === 0 || at > order[index - 1])), html);
  }
  assert.match(en, /<li[^>]*>first item<\/li>/);
  assert.match(ar, /<li[^>]*><span dir="ltr">first item<\/span><\/li>/);
  assert.match(ar, /<ul dir="rtl" style="[^"]*padding:0 24px 0 0/);
  assert.match(en, /<ul dir="ltr" style="[^"]*padding:0 0 0 24px/);
});

test("in plain text a titled list is its own block of dashed lines between the links and the footer", () => {
  const link = { label: "link label", url: "https://example.com/" };
  const text = renderText({ ...content, locale: "en", links: [link], titledList });
  assert.ok(text.includes("https://example.com/\n\nlist title\n- first item\n- second item\n\nfooter"), text);
});
