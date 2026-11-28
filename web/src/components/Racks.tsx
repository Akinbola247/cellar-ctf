import type { Challenge } from "../lib/hall";
import { shortAddr } from "../lib/hall";
import { Link } from "../lib/router";
import { Grade } from "./Art";

const art = (c: Challenge) => `${import.meta.env.BASE_URL}badges/${c.official ? c.slug : "community"}.svg`;

/** Racks shows challenges as cards, each linking to its own page. */
export function Racks({ list, names = {} }: { list: Challenge[]; names?: Record<string, string> }) {
  return (
    <div className="racks">
      {list.map((c) => (
        <Link key={c.slug} className={`cask cask-${c.difficulty.toLowerCase()}`} to={`/challenges/${c.slug}`}>
          <img src={art(c)} alt="" className="cask-art" />
          <span className="cask-title">{c.title}</span>
          <Grade level={c.difficulty} />
          <span className="cask-meta">{c.category}</span>
          <span className="cask-stats">
            <strong>{c.value}</strong> pts · {c.solves} {c.solves === 1 ? "solver" : "solvers"}
          </span>
          <span className="cask-blood">{c.firstBlood ? `First blood: ${names[c.firstBlood] ?? shortAddr(c.firstBlood)}` : "Untouched"}</span>
          {!c.official && <span className="tag">community</span>}
        </Link>
      ))}
    </div>
  );
}

export { art as challengeArt };
