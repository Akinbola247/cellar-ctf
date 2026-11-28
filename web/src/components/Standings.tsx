import type { Solve, Standing } from "../lib/hall";
import { Link } from "../lib/router";

export function Board({ rows, limit = 10 }: { rows: Standing[]; limit?: number }) {
  if (rows.length === 0) return <p className="muted">No points on the board yet. The first flag draws first blood.</p>;
  return (
    <table className="board">
      <thead>
        <tr>
          <th scope="col">#</th>
          <th scope="col">Player</th>
          <th scope="col" className="num">Points</th>
          <th scope="col" className="num">Flags</th>
        </tr>
      </thead>
      <tbody>
        {rows.slice(0, limit).map((r, i) => (
          <tr key={r.player} className={i < 3 ? `podium podium-${i + 1}` : undefined}>
            <td>{i + 1}</td>
            <td>
              <Link to={`/players/${r.player}`}>{r.name}</Link>
            </td>
            <td className="num">{r.points}</td>
            <td className="num">{r.solves}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

export function Feed({ solves, titles, limit = 10 }: { solves: Solve[]; titles: Record<string, string>; limit?: number }) {
  if (solves.length === 0) return <p className="muted">The cellar is quiet.</p>;
  return (
    <ul className="feed">
      {solves.slice(0, limit).map((s) => (
        <li key={`${s.player}-${s.slug}`}>
          <span className="feed-block">#{s.height}</span>
          <Link to={`/players/${s.player}`}>{s.name}</Link> broke <Link to={`/challenges/${s.slug}`}>{titles[s.slug] ?? s.slug}</Link>
          {s.firstBlood && <span className="blood">first blood</span>}
          <span className="feed-points">+{s.points}</span>
        </li>
      ))}
    </ul>
  );
}
