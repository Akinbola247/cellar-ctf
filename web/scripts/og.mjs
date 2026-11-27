// Renders public/og.png (1200x630) from the badge art and the Cellar mark.
import { chromium } from "playwright";
import { readFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const pub = join(dirname(fileURLToPath(import.meta.url)), "..", "public");
const badge = (s) => `data:image/svg+xml;base64,${readFileSync(join(pub, "badges", `${s}.svg`)).toString("base64")}`;
const mark = `data:image/svg+xml;base64,${readFileSync(join(pub, "favicon.svg")).toString("base64")}`;
const html = `<!doctype html><html><head>
<link href="https://fonts.googleapis.com/css2?family=IM+Fell+English+SC&family=IM+Fell+English:ital@1&display=swap" rel="stylesheet">
<style>
body{margin:0;width:1200px;height:630px;background:radial-gradient(ellipse 70% 60% at 30% 0%,rgba(243,199,122,.22),transparent 70%),#14100d;color:#ecdfc3;font-family:'IM Fell English SC',serif;display:flex;align-items:center;gap:48px;padding:0 64px;box-sizing:border-box}
h1{font-size:132px;margin:0;letter-spacing:.06em;color:#dcb878;font-weight:400}
p{font-family:'IM Fell English',serif;font-style:italic;font-size:34px;margin:8px 0 0;color:#e2d2b0}
.row{display:flex;gap:14px;margin-top:34px}.row img{width:80px;height:80px}
.mark{width:230px;height:230px;border-radius:44px}
</style></head><body>
<img class="mark" src="${mark}">
<div><h1>Cellar</h1><p>A capture-the-flag wargame for Gno, played on-chain.</p>
<div class="row">${["label", "cask", "flight", "stair", "rack", "vintage", "till", "livery"].map((s) => `<img src="${badge(s)}">`).join("")}</div></div>
</body></html>`;
const browser = await chromium.launch({ channel: "chromium" });
const page = await browser.newPage({ viewport: { width: 1200, height: 630 } });
await page.setContent(html, { waitUntil: "networkidle" });
await page.screenshot({ path: join(pub, "og.png") });
await browser.close();
console.log("og.png written");
