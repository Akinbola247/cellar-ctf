import { HALL_PATH, gnowebLink } from "../config";
import * as hall from "../lib/hall";
import { Link, useTitle } from "../lib/router";
import { useAsync } from "../lib/useAsync";
import { Board } from "../components/Standings";

export function LeaderboardPage() {
  useTitle("Leaderboard");
  const seasons = useAsync(hall.seasons, [], 60000);
  const current = seasons.data?.[seasons.data.length - 1];
  const season = useAsync(() => (current ? hall.board(current.number) : Promise.resolve([])), [current?.number], 20000);
  const all = useAsync(() => hall.board(), [], 20000);

  return (
    <>
      <header className="page-head">
        <p className="eyebrow">The hall's books</p>
        <h1>Leaderboard</h1>
        <p className="lede">
          Scores are computed by the hall realm on every read, so a challenge's value falls for all of its solvers as more people break it.{" "}
          <Link to="/learn#scoring">How scoring works</Link>.
        </p>
      </header>
      <div className="columns">
        <section className="panel parchment">
          <h2>{current ? `Season ${current.number}: ${current.name}` : "This season"}</h2>
          <Board rows={season.data ?? []} limit={100} />
        </section>
        <section className="panel parchment">
          <h2>All time</h2>
          <Board rows={all.data ?? []} limit={100} />
        </section>
      </div>
      <section className="panel parchment">
        <h2>Seasons</h2>
        <table className="board">
          <thead>
            <tr>
              <th scope="col">Season</th>
              <th scope="col">Blocks</th>
              <th scope="col" className="num">Claims</th>
              <th scope="col">Podium</th>
            </tr>
          </thead>
          <tbody>
            {(seasons.data ?? [])
              .slice()
              .reverse()
              .map((s) => (
                <tr key={s.number}>
                  <td>
                    {s.number}. {s.name}
                  </td>
                  <td className="mono small">
                    {s.openedAt} to {s.closedAt || "now"}
                  </td>
                  <td className="num">{s.claims}</td>
                  <td>
                    {s.podium.length === 0
                      ? "open"
                      : s.podium.map((p, i) => (
                          <span key={p}>
                            {i > 0 && ", "}
                            <Link to={`/players/${p}`}>{hall.shortAddr(p)}</Link>
                          </span>
                        ))}
                  </td>
                </tr>
              ))}
          </tbody>
        </table>
        <p className="small">
          Same data on gnoweb: <a href={gnowebLink(HALL_PATH, ":board")} target="_blank" rel="noreferrer">board</a> ·{" "}
          <a href={gnowebLink(HALL_PATH, ":seasons")} target="_blank" rel="noreferrer">seasons</a>
        </p>
      </section>
    </>
  );
}
