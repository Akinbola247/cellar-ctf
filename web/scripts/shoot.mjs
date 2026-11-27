// Screenshots of the site for visual review.
// Usage: node scripts/shoot.mjs <base-url> <out-dir> [query]
import { chromium } from "playwright";
import { mkdirSync } from "node:fs";

const [base = "http://127.0.0.1:4173/", dir = "shots", query = ""] = process.argv.slice(2);
mkdirSync(dir, { recursive: true });
const pages = [
  ["lobby", "#/"],
  ["label", "#/c/label"],
  ["livery", "#/c/livery"],
  ["player", "#/p/g1zkzjmyveh7euq83h5zhnhj6mg0d7kr35nphzd2"],
  ["author", "#/author"],
];
const browser = await chromium.launch({ channel: "chromium" });
for (const [w, h, tag] of [
  [1366, 900, "desktop"],
  [390, 844, "phone"],
]) {
  const page = await browser.newPage({ viewport: { width: w, height: h } });
  for (const [name, hash] of pages) {
    await page.goto(`${base}${query}${hash}`);
    await page.waitForTimeout(2500);
    await page.screenshot({ path: `${dir}/${tag}-${name}.png`, fullPage: true });
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth);
    if (overflow) console.log(`horizontal overflow: ${tag} ${name}`);
  }
  await page.close();
}
await browser.close();
console.log("shots in", dir);
