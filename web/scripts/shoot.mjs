// Screenshots every route of the site for visual review, checks that each
// route loads directly (deep link), that client-side navigation works, and
// that nothing scrolls horizontally on a phone.
// Usage: node scripts/shoot.mjs <base-url> <out-dir> [query]
import { chromium } from "playwright";
import { mkdirSync } from "node:fs";

const [base = "http://127.0.0.1:8090/cellar-ctf", dir = "shots", query = ""] = process.argv.slice(2);
mkdirSync(dir, { recursive: true });
const routes = [
  ["landing", "/"],
  ["challenges", "/challenges/"],
  ["label", "/challenges/label/"],
  ["livery", "/challenges/livery/"],
  ["leaderboard", "/leaderboard/"],
  ["player", "/players/g1zkzjmyveh7euq83h5zhnhj6mg0d7kr35nphzd2/"],
  ["solves", "/solves/"],
  ["learn", "/learn/"],
  ["author", "/author/"],
];
const browser = await chromium.launch({ channel: "chromium" });
for (const [w, h, tag] of [
  [1366, 900, "desktop"],
  [390, 844, "phone"],
]) {
  const page = await browser.newPage({ viewport: { width: w, height: h } });
  for (const [name, path] of routes) {
    const res = await page.goto(`${base}${path}${query}`);
    await page.waitForTimeout(2500);
    const title = await page.title();
    const width = await page.evaluate(() => document.documentElement.scrollWidth);
    console.log(`${tag} ${name} status=${res.status()} title="${title}"${width > w ? ` OVERFLOW ${width}` : ""}`);
    await page.screenshot({ path: `${dir}/${tag}-${name}.png`, fullPage: true });
  }
  await page.close();
}
// Client-side navigation: from the landing page through the nav.
const page = await browser.newPage();
await page.goto(`${base}/${query}`);
await page.getByRole("navigation", { name: "Main" }).getByRole("link", { name: "Leaderboard" }).click();
await page.waitForTimeout(1500);
console.log("nav ->", new URL(page.url()).pathname, await page.title());
await page.goBack();
await page.waitForTimeout(800);
console.log("back ->", new URL(page.url()).pathname);
await page.goto(`${base}/${query}#/c/till`);
await page.waitForTimeout(1500);
console.log("legacy #/c/till ->", new URL(page.url()).pathname, await page.title());
await browser.close();
