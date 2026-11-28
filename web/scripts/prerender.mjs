// Writes a real index.html for every route of the site so deep links and
// refreshes work on static hosting (GitHub Pages): the static pages, one per
// challenge and one per known player, read from the chain at build time.
// Unknown paths fall back to 404.html, which boots the same app.
// Usage: node scripts/prerender.mjs [rpc]
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const RPC = process.argv[2] ?? "https://rpc.onyx.testnets.gno.land";
const SITE = "https://akinbola247.github.io/cellar-ctf";
const HALL = "gno.land/r/g15c02s5hhdny9uvr9za3xsyn9sw8p0klptrh6kf/cellar/hall";
const dist = new URL("../dist/", import.meta.url).pathname;
const shell = readFileSync(join(dist, "index.html"), "utf8");

async function api(what) {
  const data = Buffer.from(`${HALL}:api/${what}`).toString("base64");
  const res = await fetch(RPC, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ jsonrpc: "2.0", id: 1, method: "abci_query", params: { path: "vm/qrender", data } }),
  });
  const body = await res.json();
  return JSON.parse(Buffer.from(body.result.response.ResponseBase.Data, "base64").toString());
}

const esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/"/g, "&quot;");

function page(route, title, description) {
  const full = title ? `${title} · Cellar` : "Cellar: a capture-the-flag wargame for Gno";
  const html = shell
    .replace(/<title>[^<]*<\/title>/, `<title>${esc(full)}</title>`)
    .replace(/<meta name="description" content="[^"]*" \/>/, `<meta name="description" content="${esc(description)}" />`)
    .replace(/<meta property="og:title" content="[^"]*" \/>/, `<meta property="og:title" content="${esc(full)}" />`)
    .replace(/<meta property="og:description" content="[^"]*" \/>/, `<meta property="og:description" content="${esc(description)}" />`)
    .replace("</head>", `  <link rel="canonical" href="${SITE}${route}" />\n  </head>`);
  const dir = join(dist, route);
  mkdirSync(dir, { recursive: true });
  writeFileSync(join(dir, "index.html"), html);
}

const statics = [
  ["/challenges/", "Challenges", "Every Cellar challenge: live Gno realms with a flaw to find, graded Easy to Hard."],
  ["/leaderboard/", "Leaderboard", "Season and all-time standings of the Cellar, computed by the hall realm."],
  ["/players/", "Players", "Cellar players and their standings."],
  ["/solves/", "Solves", "Every flag claimed in the Cellar, newest first."],
  ["/learn/", "Learn", "How to play Cellar: Adena setup, the faucet, playing from a terminal, scoring and badges."],
  ["/author/", "Author a challenge", "Write a community challenge for the Cellar by importing the flag package."],
];
for (const [route, title, description] of statics) page(route, title, description);

let challenges = [];
let players = [];
try {
  challenges = await api("challenges");
  players = await api("board");
} catch (e) {
  console.warn("chain unreachable, only static routes prerendered:", e.message);
}
for (const c of challenges) {
  page(`/challenges/${c.slug}/`, c.title, `${c.difficulty} · ${c.category}. ${c.brief}`);
}
for (const p of players) {
  page(`/players/${p.player}/`, p.name, `${p.name} on the Cellar board: ${p.points} points, ${p.solves} flags.`);
}
writeFileSync(join(dist, "404.html"), shell.replace("<head>", '<head>\n    <meta name="robots" content="noindex" />'));
writeFileSync(join(dist, ".nojekyll"), "");
console.log(`prerendered ${statics.length} pages, ${challenges.length} challenges, ${players.length} players`);
