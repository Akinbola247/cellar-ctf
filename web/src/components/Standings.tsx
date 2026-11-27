import type { Solve, Standing } from "../lib/hall";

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
              <a href={`#/p/${r.player}`}>{r.name}</a>
            </td>
            <td className="num">{r.points}</td>
            <td className="num">{r.solves}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

export function Feed({ solves, titles }: { solves: Solve[]; titles: Record<string, string> }) {
  if (solves.length === 0) return <p className="muted">The cellar is quiet.</p>;
  return (
    <ul className="feed">
      {solves.slice(0, 10).map((s) => (
        <li key={`${s.player}-${s.slug}`}>
          <span className="feed-block">#{s.height}</span>
          <a href={`#/p/${s.player}`}>{s.name}</a> broke <a href={`#/c/${s.slug}`}>{titles[s.slug] ?? s.slug}</a>
          {s.firstBlood && <span className="blood">first blood</span>}
        </li>
      ))}
    </ul>
  );
}
