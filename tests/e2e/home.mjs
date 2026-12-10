// E2E for the homepage (Playwright from the studio tools: ~/.veon/tools, no extra dependency here).
// Usage: node tests/e2e/home.mjs [url]   (default http://localhost:4321/; run `npm run preview` first)
import path from "node:path";
import os from "node:os";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const { chromium } = require(path.join(os.homedir(), ".veon", "tools", "node_modules", "playwright"));
const url = process.argv[2] || "http://localhost:4321/";
const H1 = "Жива школа мов у Львові, Запоріжжі та онлайн";
const SECTIONS = ["hero", "directions", "method", "prices", "founder", "business", "faq", "path", "trial"];
const ALLOWED = [/^#/, /^tel:\+380952017092$/, /^tel:\+380686266323$/, /^mailto:info@lapaz\.lviv\.ua$/, /^https:\/\/t\.me\/\+380952017092$/, /^https:\/\/wa\.me\/380952017092$/, /^https:\/\/www\.instagram\.com\/la_paz_centro_lviv\/$/, /^https:\/\/www\.instagram\.com\/la_paz_centro\/$/, /^https:\/\/www\.facebook\.com\/lapazzp\/$/, /^viber:\/\/chat\?number=%2B380952017092$/, /^https:\/\/www\.google\.com\/maps\/search\/\?api=1&query=/];

let failed = 0;
const check = (ok, msg) => { console.log(`${ok ? "PASS" : "FAIL"} ${msg}`); if (!ok) failed += 1; };

const browser = await chromium.launch();
try {
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await page.goto(url, { waitUntil: "networkidle" });
  check((await page.locator("h1").count()) === 1 && (await page.locator("h1").innerText()).replace(/\s+/g, " ").trim() === H1, "one H1 with the concept text");
  const ids = await page.evaluate((s) => s.map((id) => { const el = document.getElementById(id); return el ? el.getBoundingClientRect().top + scrollY : -1; }), SECTIONS);
  check(ids.every((y, i) => y >= 0 && (i === 0 || y > ids[i - 1])), "sections present in concept order");
  const hrefs = await page.$$eval("a[href]", (as) => as.map((a) => a.getAttribute("href")));
  const bad = hrefs.filter((h) => !ALLOWED.some((re) => re.test(h)));
  check(hrefs.every((h) => !/lapaz\.lviv\.ua/.test(h.replace(/^mailto:.*/, ""))), "no links to the client's current site");
  check(bad.length === 0, `links only to anchors and client channels${bad.length ? ": " + bad.join(", ") : ""}`);
  const anchors = hrefs.filter((h) => h.startsWith("#") && h.length > 1);
  const missing = await page.evaluate((a) => a.filter((h) => !document.getElementById(h.slice(1))), anchors);
  check(missing.length === 0, `every anchor has a target${missing.length ? ": " + missing.join(", ") : ""}`);
  check((await page.locator(".future-link[href]").count()) === 0 && (await page.locator(".future-link[aria-disabled='true']").count()) > 0, "FutureLink items are inactive, without href");
  check((await page.locator("text=/\bdemo\b|демо/i").count()) === 0, "no demo labels");

  // Prices switcher
  await page.locator("#tab-pair").click();
  check(await page.locator("#plan-pair").isVisible() && !(await page.locator("#plan-group").isVisible()), "price tabs switch panels");
  await page.locator("#tab-pair").press("ArrowRight");
  check(await page.locator("#plan-solo").isVisible(), "price tabs move with arrow keys");

  // Hero fold at 1280x800
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto(url, { waitUntil: "networkidle" });
  const fold = await page.evaluate(() => [document.querySelector("h1"), document.querySelector(".hero__cta")].every((el) => el && el.getBoundingClientRect().bottom <= innerHeight));
  check(fold, "H1 and main action inside 1280x800");

  // Widths: no sideways scroll, header CTA inside the screen
  for (const w of [320, 375, 390, 768, 1024, 1280, 1440]) {
    await page.setViewportSize({ width: w, height: 800 });
    await page.goto(url, { waitUntil: "networkidle" });
    const r = await page.evaluate(() => {
      const cta = document.querySelector(".hdr__cta").getBoundingClientRect();
      return { sw: document.documentElement.scrollWidth, cw: document.documentElement.clientWidth, cta: cta.right <= innerWidth && cta.left >= 0 };
    });
    check(r.sw <= r.cw && r.cta, `${w}px: no horizontal scroll, header CTA fully visible`);
  }

  // Mobile 390x844: main CTA visible, menu opens with channels
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto(url, { waitUntil: "networkidle" });
  const ctaIn = await page.evaluate(() => { const b = document.querySelector(".hero__cta").getBoundingClientRect(); return b.bottom <= innerHeight && b.top >= 0; });
  check(ctaIn, "390x844: «Записатися на пробне» visible without scrolling");
  const leadIn = await page.evaluate(() => document.querySelector(".hero__lead").getBoundingClientRect().bottom <= innerHeight);
  check(leadIn, "390x844: lead with all languages on the first screen");
  await page.locator(".hdr__burger").click();
  check(await page.locator("#menu").isVisible() && (await page.locator("#menu a[href^='https://t.me']").count()) === 1 && (await page.locator("#menu a[href='tel:+380686266323']").count()) === 1, "menu opens with messengers and the corporate number");
  await page.locator("#menu a[href='#prices']").click();
  await page.waitForTimeout(300);
  check(!(await page.locator("#menu").isVisible()), "menu closes after an anchor tap");

  // Reduced motion: subtitles visible at once
  const rm = await browser.newPage({ viewport: { width: 1440, height: 900 }, reducedMotion: "reduce" });
  await rm.goto(url, { waitUntil: "networkidle" });
  const cues = await rm.$$eval(".cue", (cs) => cs.map((c) => getComputedStyle(c).opacity));
  check(cues.every((o) => o === "1"), "reduced motion: subtitles visible without waiting");
  check(errors.length === 0, `no script errors${errors.length ? ": " + errors.join("; ") : ""}`);
} finally {
  await browser.close();
}
console.log(failed ? `RESULT: FAIL (${failed})` : "RESULT: PASS");
process.exit(failed ? 1 : 0);
