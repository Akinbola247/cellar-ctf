// Hand-drawn SVG artwork in an engraving style: hatching patterns, the
// Cellar mark, the vault scene for the lobby and a lantern.

/** Mark is the Cellar logo: a barrel head with a keyhole cut through it. */
export function Mark({ size = 40, title = "Cellar" }: { size?: number; title?: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" role="img" aria-label={title} className="mark">
      <defs>
        <clipPath id="mark-head">
          <circle cx="32" cy="32" r="24" />
        </clipPath>
      </defs>
      <circle cx="32" cy="32" r="29" fill="none" stroke="currentColor" strokeWidth="4" />
      <circle cx="32" cy="32" r="24" fill="none" stroke="currentColor" strokeWidth="1.4" />
      <g clipPath="url(#mark-head)" stroke="currentColor" strokeWidth="1.1">
        {[14, 22, 30, 38, 46].map((x) => (
          <line key={x} x1={x + 2} y1="6" x2={x + 2} y2="58" />
        ))}
      </g>
      <path
        d="M32 18a7 7 0 0 1 4.2 12.6L39 46H25l2.8-15.4A7 7 0 0 1 32 18z"
        fill="var(--mark-cut, #14100d)"
        stroke="currentColor"
        strokeWidth="1.6"
      />
    </svg>
  );
}

/** Hatching defines reusable engraving patterns; render once per page. */
export function Hatching() {
  return (
    <svg width="0" height="0" style={{ position: "absolute" }} aria-hidden>
      <defs>
        <pattern id="hatch" width="4" height="4" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
          <line x1="0" y1="0" x2="0" y2="4" stroke="currentColor" strokeWidth="0.7" />
        </pattern>
        <pattern id="hatch-dense" width="2.6" height="2.6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
          <line x1="0" y1="0" x2="0" y2="2.6" stroke="currentColor" strokeWidth="0.8" />
        </pattern>
        <pattern id="cross" width="4" height="4" patternUnits="userSpaceOnUse">
          <path d="M0 0L4 4M4 0L0 4" stroke="currentColor" strokeWidth="0.5" />
        </pattern>
        <radialGradient id="glow" cx="50%" cy="40%" r="60%">
          <stop offset="0%" stopColor="#f3c77a" stopOpacity="0.55" />
          <stop offset="45%" stopColor="#c9883a" stopOpacity="0.16" />
          <stop offset="100%" stopColor="#000" stopOpacity="0" />
        </radialGradient>
      </defs>
    </svg>
  );
}

function Barrel({ x, y, s = 1 }: { x: number; y: number; s?: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <ellipse cx="0" cy="0" rx="26" ry="26" fill="url(#hatch)" stroke="currentColor" strokeWidth="2" />
      <ellipse cx="0" cy="0" rx="21" ry="21" fill="none" stroke="currentColor" strokeWidth="1" />
      <ellipse cx="0" cy="0" rx="5" ry="5" fill="currentColor" opacity="0.8" />
      <path d="M-26 0h-10M26 0h10" stroke="currentColor" strokeWidth="1" />
    </g>
  );
}

/** Vault is the lobby engraving: brick arches over racks of casks, lit by a lantern. */
export function Vault() {
  const casks: [number, number, number][] = [];
  for (let row = 0; row < 2; row++) {
    for (let i = 0; i < 7; i++) {
      casks.push([110 + i * 64 + (row % 2) * 32, 222 - row * 50, 0.95]);
    }
  }
  return (
    <svg viewBox="0 0 680 280" className="vault" role="img" aria-label="An engraving of a vaulted wine cellar lit by a lantern">
      <rect x="0" y="0" width="680" height="280" fill="url(#glow)" />
      <g color="var(--brass)" opacity="0.9">
        {[0, 1, 2].map((i) => (
          <path
            key={i}
            d={`M${40 + i * 210} 280V120a${100} ${100} 0 0 1 200 0V280`}
            fill="none"
            stroke="currentColor"
            strokeWidth="3"
          />
        ))}
        {[0, 1, 2].map((i) => (
          <path
            key={`b${i}`}
            d={`M${54 + i * 210} 280V122a86 86 0 0 1 172 0V280`}
            fill="none"
            stroke="currentColor"
            strokeWidth="1"
            strokeDasharray="10 4"
          />
        ))}
        <rect x="0" y="252" width="680" height="28" fill="url(#hatch-dense)" />
        {casks.map(([x, y, s], i) => (
          <Barrel key={i} x={x} y={y} s={s} />
        ))}
        <g transform="translate(340 0)">
          <line x1="0" y1="0" x2="0" y2="38" stroke="currentColor" strokeWidth="1.5" />
          <Lantern />
        </g>
      </g>
    </svg>
  );
}

/** Lantern is a small hanging lantern, drawn at the origin. */
export function Lantern() {
  return (
    <g transform="translate(-14 38)">
      <path d="M14 0l-9 8h18z" fill="currentColor" />
      <rect x="4" y="8" width="20" height="30" fill="none" stroke="currentColor" strokeWidth="2" />
      <rect x="8" y="12" width="12" height="22" fill="#f3c77a" opacity="0.85" />
      <path d="M14 30c-3-3-2-7 0-11 2 4 3 8 0 11z" fill="#c25a1c" />
      <path d="M4 38h20l-3 6H7z" fill="currentColor" />
    </g>
  );
}

/** Rule is an ornamental divider. */
export function Rule() {
  return (
    <svg viewBox="0 0 240 14" className="rule" aria-hidden>
      <path d="M0 7h100M140 7h100" stroke="currentColor" strokeWidth="1" />
      <path d="M120 1l6 6-6 6-6-6z" fill="currentColor" />
      <circle cx="106" cy="7" r="2" fill="currentColor" />
      <circle cx="134" cy="7" r="2" fill="currentColor" />
    </svg>
  );
}

/** Grade draws the difficulty as one, two or three cask marks. */
export function Grade({ level }: { level: "Easy" | "Medium" | "Hard" }) {
  const n = level === "Easy" ? 1 : level === "Medium" ? 2 : 3;
  return (
    <span className={`grade grade-${level.toLowerCase()}`} title={level}>
      <svg viewBox="0 0 54 16" width="54" height="16" aria-hidden>
        {[0, 1, 2].map((i) => (
          <g key={i} transform={`translate(${i * 18 + 8} 8)`} opacity={i < n ? 1 : 0.25}>
            <ellipse rx="7" ry="7" fill="none" stroke="currentColor" strokeWidth="1.6" />
            <path d="M-7 0h14M0 -7v14" stroke="currentColor" strokeWidth="0.8" />
          </g>
        ))}
      </svg>
      <span>{level}</span>
    </span>
  );
}
