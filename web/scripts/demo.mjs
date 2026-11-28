// Records a captioned walkthrough of the live site and the hall on gnoweb.
// Usage: node scripts/demo.mjs [site-url] [out-dir]
import { chromium } from "playwright";
import { mkdirSync, renameSync, readdirSync } from "node:fs";
import { join } from "node:path";

const site = process.argv[2] ?? "https://akinbola247.github.io/cellar-ctf/";
const out = process.argv[3] ?? "../demo";
const hall = "https://onyx.testnets.gno.land/r/g15c02s5hhdny9uvr9za3xsyn9sw8p0klptrh6kf/cellar/hall";
const ash = "g1zkzjmyveh7euq83h5zhnhj6mg0d7kr35nphzd2";
mkdirSync(out, { recursive: true });

const browser = await chromium.launch({ channel: "chromium" });
const ctx = await browser.newContext({
  viewport: { width: 1440, height: 900 },
  recordVideo: { dir: out, size: { width: 1440, height: 900 } },
});
const page = await ctx.newPage();

async function caption(text, ms = 3200) {
  await page.evaluate((t) => {
    let el = document.getElementById("demo-caption");
    if (!el) {
      el = document.createElement("div");
      el.id = "demo-caption";
      el.style.cssText =
        "position:fixed;left:50%;bottom:36px;transform:translateX(-50%);max-width:980px;z-index:99999;" +
        "background:rgba(20,16,13,.93);color:#ecdfc3;border:1px solid #b48a4a;padding:14px 22px;" +
        "font:20px/1.45 Georgia,serif;text-align:center;box-shadow:0 10px 30px rgba(0,0,0,.5)";
      document.body.appendChild(el);
    }
    el.textContent = t;
  }, text);
  await page.waitForTimeout(ms);
}

async function glide(to, ms = 2400) {
  await page.evaluate(
    ([y, d]) =>
      new Promise((r) => {
        const s = window.scrollY;
        const t0 = performance.now();
        const step = (t) => {
          const k = Math.min(1, (t - t0) / d);
          window.scrollTo(0, s + (y - s) * (0.5 - Math.cos(Math.PI * k) / 2));
          k < 1 ? requestAnimationFrame(step) : r();
        };
        requestAnimationFrame(step);
      }),
    [to, ms],
  );
}

const go = async (url) => {
  await page.goto(url, { waitUntil: "networkidle" });
  await page.waitForTimeout(1200);
};

await go(site);
await caption("Cellar: a capture-the-flag wargame for Gno, played on the gno.land Onyx testnet.", 3800);
await caption("Eight live realms, each with a flaw the Gno docs warn about. Break one, then claim the flag in the hall.", 3800);
await glide(560);
await caption("Break, claim, climb. Everything on these pages is read live from the chain.", 3400);
await go(`${site}challenges/`);
await caption("Challenges: graded Easy to Hard, each teaching one Gno semantic, with value and first blood.", 4000);
await glide(900);
await caption("The community cellar holds challenges written by players with the flag package.", 3400);

await go(hall);
await caption("The scoreboard is itself a realm. Its Render is a complete game UI on gnoweb.", 3800);
await glide(700);
await caption("Challenges, standings and recent solves, straight from Render.", 3000);
await go(`${hall}:c/livery`);
await caption("Each challenge has a page: its brief, its realm and source, and who solved it first.", 3600);

await go(`${site}challenges/label/`);
await caption("On the site, The Forged Label: an Easy challenge played from your wallet.", 3400);
await glide(520);
await caption("The source viewer reads the deployed realm with vm/qfile. This is the code you are up against.", 3800);
await page.getByRole("tab", { name: "challenge.gno" }).click();
await page.waitForTimeout(1600);
await page.getByRole("tab", { name: "label.gno" }).click();
await caption("Every function gets a form that signs with Adena, plus the exact gnokey command.", 3400);
await page.getByText("Same call with gnokey").first().click();
await page.waitForTimeout(1600);
await glide(1250);
await caption("Barkeep, the hint tutor, never gives the answer. Its study ladder points at the concept and the docs.", 3600);
await page.getByRole("button", { name: "Where should I start reading?" }).click();
await page.waitForTimeout(1400);
await caption("With WebGPU it also runs a small model inside the browser with WebLLM: no API key, nothing leaves the machine.", 4200);

await go(`${site}challenges/livery/`);
await caption("Borrowed Livery, a Hard challenge: some flaws can only be reached from code of your own.", 3600);
await glide(1180);
await caption("So the page has an editor with a skeleton. Deploy it under your address and call Solve.", 3400);
await caption("On gno.land only you can deploy under your namespace, so the hall can credit you safely.", 3600);

await go(`${site}leaderboard/`);
await caption("The leaderboard: this season and all time, computed by the hall realm on every read.", 3600);
await go(`${site}players/${ash}/`);
await caption("Claims are verified: the hall asks the challenge whether this player captured it.", 3600);
await glide(420);
await caption("Points decay as more players solve; first blood earns a bonus; each solve mints a GRC721 badge.", 3800);

await go(`${site}solves/`);
await caption("Every solve, live: block, player, challenge, and what it is worth today.", 3400);
await go(`${site}learn/`);
await caption("Learn: Adena setup, the faucet, playing from a terminal, scoring, badges and seasons.", 3600);
await go(`${site}author/`);
await caption("The flag package is public. Anyone can author a challenge and enlist it with the hall.", 3600);
await go(`${hall}:community`);
await caption("The Corkscrew was written from a second account, imported the package, and was approved by the curator.", 4200);

await go(site);
await caption("Cellar: learn Gno by breaking it.  github.com/Akinbola247/cellar-ctf", 3800);

const video = page.video();
await ctx.close();
await browser.close();
const path = await video.path();
const final = join(out, "cellar-walkthrough.webm");
renameSync(path, final);
for (const f of readdirSync(out)) if (f.endsWith(".webm") && f !== "cellar-walkthrough.webm") console.log("extra", f);
console.log("video:", final);
