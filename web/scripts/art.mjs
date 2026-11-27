// Generates the badge medallions and the favicon into public/.
// Run: node scripts/art.mjs
import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const out = join(dirname(fileURLToPath(import.meta.url)), "..", "public");
mkdirSync(join(out, "badges"), { recursive: true });

const BRASS = "#b48a4a";
const BRASS_HI = "#dcb878";
const INK = "#1c1612";
const OXBLOOD = "#6b1d22";
const PARCHMENT = "#ecdfc3";

// Emblems are drawn in a 100x100 box centred on the origin, stroked in
// the current colour.
const emblems = {
  label: `
    <path d="M-26 -20h52v40h-52z" />
    <path d="M-26 -20l-6 -6M26 -20l6 -6M-26 20l-6 6M26 20l6 6" />
    <path d="M-18 -8h36M-18 2h28M-18 12h20" stroke-width="1.6" />
    <path d="M14 30L36 -2l4 3L18 33z" fill="currentColor" />`,
  cask: `
    <path d="M-24 -30c-10 20-10 40 0 60h48c10-20 10-40 0-60z" />
    <path d="M-29 -16h58M-31 0h62M-29 16h58" />
    <path d="M-12 -30v60M0 -30v60M12 -30v60" stroke-width="1" />
    <circle cx="0" cy="0" r="4" fill="currentColor" />`,
  flight: [-24, 0, 24]
    .map(
      (x) => `<path d="M${x - 9} -26h18c0 16-4 24-9 24s-9-8-9-24z" />
      <path d="M${x} -2v20M${x - 8} 20h16" />
      <path d="M${x - 7} -16h14" stroke-width="1" />`,
    )
    .join(""),
  stair: `
    <path d="M-30 30v-12h12v-12h12v-12h12v-12h12v-12h12" />
    <path d="M-30 30h60" />
    <path d="M-30 18h12M-18 6h12M-6 -6h12M6 -18h12" stroke-width="1" stroke-dasharray="2 2" />
    <path d="M-30 -28a30 30 0 0 1 30 -8" stroke-width="1.4" />`,
  rack: `
    <path d="M-30 -30h60v60h-60z" />
    <path d="M-30 -30l60 60M30 -30l-60 60M-30 0l30 -30l30 30l-30 30z" stroke-width="1.6" />
    <circle cx="0" cy="-15" r="5" fill="currentColor" />
    <circle cx="-15" cy="0" r="5" /><circle cx="15" cy="0" r="5" /><circle cx="0" cy="15" r="5" />`,
  vintage: `
    <path d="M-5 -36h10v12c0 6 11 10 11 20v40h-32v-40c0-10 11-14 11-20z" />
    <path d="M-16 4h32v18h-32z" fill="currentColor" fill-opacity="0.15" />
    <text x="0" y="17" text-anchor="middle" font-family="Georgia, serif" font-size="11" fill="currentColor" stroke="none">1811</text>`,
  till: `
    <ellipse cx="0" cy="18" rx="24" ry="7" />
    <path d="M-24 18v-10M24 18v-10" />
    <ellipse cx="0" cy="8" rx="24" ry="7" />
    <path d="M-24 8v-10M24 8v-10" />
    <ellipse cx="0" cy="-2" rx="24" ry="7" />
    <ellipse cx="6" cy="-20" rx="16" ry="16" />
    <path d="M6 -28v16M0 -24h10M2 -16h10" stroke-width="1.6" />`,
  livery: `
    <circle cx="-14" cy="-14" r="14" />
    <circle cx="-14" cy="-14" r="6" />
    <path d="M-4 -4l34 34M18 18l-6 6M24 24l-6 6M30 30l-4 4" />`,
  community: `
    <ellipse cx="0" cy="0" rx="28" ry="28" />
    <ellipse cx="0" cy="0" rx="20" ry="20" />
    <path d="M-20 0h40M0 -20v40" stroke-width="1" />
    <circle cx="0" cy="0" r="5" fill="currentColor" />`,
};

const roman = ["", "I", "II", "III"];

function medallion({ emblem, ring = BRASS, field = INK, ink = BRASS_HI, drop = false, laurel = null }) {
  const beads = Array.from({ length: 36 }, (_, i) => {
    const a = (i / 36) * Math.PI * 2;
    return `<circle cx="${(60 + Math.cos(a) * 52).toFixed(2)}" cy="${(60 + Math.sin(a) * 52).toFixed(2)}" r="1.4" />`;
  }).join("");
  const leaves = laurel
    ? Array.from({ length: 9 }, (_, i) => {
        const a = Math.PI * (0.62 + i * 0.09);
        const x = 60 + Math.cos(a) * 40;
        const y = 60 + Math.sin(a) * 40;
        const deg = (a * 180) / Math.PI + 90;
        return `<ellipse cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" rx="3" ry="7" transform="rotate(${deg.toFixed(0)} ${x.toFixed(1)} ${y.toFixed(1)})" />
        <ellipse cx="${(120 - x).toFixed(1)}" cy="${y.toFixed(1)}" rx="3" ry="7" transform="rotate(${(-deg).toFixed(0)} ${(120 - x).toFixed(1)} ${y.toFixed(1)})" />`;
      }).join("")
    : "";
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120" width="240" height="240">
  <defs>
    <pattern id="h" width="3" height="3" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
      <line x1="0" y1="0" x2="0" y2="3" stroke="${ring}" stroke-width="0.5" stroke-opacity="0.35" />
    </pattern>
  </defs>
  <circle cx="60" cy="60" r="58" fill="${ring}" />
  <circle cx="60" cy="60" r="55" fill="${field}" />
  <g fill="${ring}">${beads}</g>
  <circle cx="60" cy="60" r="47" fill="url(#h)" stroke="${ring}" stroke-width="1.5" />
  <circle cx="60" cy="60" r="43" fill="none" stroke="${ring}" stroke-width="0.8" />
  ${laurel ? `<g fill="${ring}" fill-opacity="0.9">${leaves}</g>` : ""}
  <g transform="translate(60 60) scale(${laurel ? 0.75 : 0.95})" fill="none" stroke="${ink}" stroke-width="2.2" stroke-linejoin="round" stroke-linecap="round" color="${ink}">
    ${emblem}
  </g>
  ${drop ? `<path d="M60 96c-5-6-6-10-6-12a6 6 0 0 1 12 0c0 2-1 6-6 12z" fill="${PARCHMENT}" transform="translate(0 -4)" />` : ""}
</svg>
`;
}

for (const [slug, emblem] of Object.entries(emblems)) {
  writeFileSync(join(out, "badges", `${slug}.svg`), medallion({ emblem }));
  if (slug !== "community") {
    writeFileSync(
      join(out, "badges", `blood-${slug}.svg`),
      medallion({ emblem, ring: OXBLOOD, field: "#2a0f11", ink: PARCHMENT, drop: true }),
    );
  }
}

for (let rank = 1; rank <= 3; rank++) {
  const numeral = `<text x="0" y="12" text-anchor="middle" font-family="Georgia, serif" font-size="34" fill="currentColor" stroke="none">${roman[rank]}</text>`;
  const ring = [BRASS_HI, "#a9a39a", "#9c6b3c"][rank - 1];
  writeFileSync(join(out, "badges", `season-${rank}.svg`), medallion({ emblem: numeral, ring, ink: ring, laurel: true }));
}

// Favicon: the Cellar mark in brass on night.
writeFileSync(
  join(out, "favicon.svg"),
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64">
  <rect width="64" height="64" rx="12" fill="#14100d" />
  <defs><clipPath id="c"><circle cx="32" cy="32" r="22" /></clipPath></defs>
  <g stroke="${BRASS_HI}" fill="none">
    <circle cx="32" cy="32" r="26" stroke-width="4.5" />
    <g clip-path="url(#c)" stroke-width="1.4">${[15, 23, 31, 39, 47].map((x) => `<line x1="${x + 2}" y1="6" x2="${x + 2}" y2="58" />`).join("")}</g>
  </g>
  <path d="M32 18a7 7 0 0 1 4.2 12.6L39 46H25l2.8-15.4A7 7 0 0 1 32 18z" fill="#14100d" stroke="${BRASS_HI}" stroke-width="1.8" />
</svg>
`,
);
console.log("art written to", out);
