import { HALL_PATH, gnoscanAccount, gnowebLink } from "../config";
import * as hall from "../lib/hall";
import { useAsync } from "../lib/useAsync";
import { Board } from "../components/Standings";

const art = (uri: string) => `${import.meta.env.BASE_URL}badges/${uri.split("/").pop()}`;

function badgeTitle(id: string, titles: Record<string, string>): string {
  const [kind, a, b] = id.split(":");
  if (kind === "blood") return `First blood: ${titles[a] ?? a}`;
  if (kind === "season") return `Season ${a}, rank ${b}`;
  return titles[a] ?? a;
}

export function PlayerPage({ who }: { who: string }) {
  const p = useAsync(() => hall.profile(who), [who], 30000);
  const ch = useAsync(hall.challenges, []);
  const titles = Object.fromEntries((ch.data ?? []).map((c) => [c.slug, c.title]));

  if (p.error) return <p className="error">{p.error === "unknown player" ? "Nobody by that name has been to the cellar." : p.error}</p>;
  if (!p.data) return <p className="muted">Looking through the guest book…</p>;
  const d = p.data;

  return (
    <article className="player">
      <header className="panel parchment player-head">
        <h1>{d.name}</h1>
        <p className="mono small">{d.player}</p>
        <dl className="stats">
          <div>
            <dt>All time</dt>
            <dd>{d.points}</dd>
          </div>
          <div>
            <dt>This season</dt>
            <dd>{d.seasonPoints}</dd>
          </div>
          <div>
            <dt>Flags</dt>
            <dd>{d.flags}</dd>
          </div>
        </dl>
        <p className="small">
          <a href={gnowebLink(HALL_PATH, `:p/${d.player}`)} target="_blank" rel="noreferrer">gnoweb profile</a> ·{" "}
          <a href={gnoscanAccount(d.player)} target="_blank" rel="noreferrer">GnoScan</a>
        </p>
      </header>

      <section>
        <h2 className="section-title">Badges</h2>
        {d.badges.length === 0 && <p className="muted">No badges yet.</p>}
        <div className="badges">
          {d.badges.map((b) => (
            <figure key={b.id} className="badge">
              <img src={art(b.uri)} alt="" />
              <figcaption>{badgeTitle(b.id, titles)}</figcaption>
            </figure>
          ))}
        </div>
        <p className="small muted">Badges are GRC721 tokens minted by the hall. The hall exposes no transfer, so they stay with you.</p>
      </section>

      <section className="panel parchment">
        <h2>Flags</h2>
        <ul className="feed">
          {d.solves.map((s) => (
            <li key={s.slug}>
              <span className="feed-block">#{s.height}</span>
              <a href={`#/c/${s.slug}`}>{titles[s.slug] ?? s.slug}</a> · season {s.season} · {s.points} pts
              {s.firstBlood && <span className="blood">first blood</span>}
            </li>
          ))}
        </ul>
      </section>
    </article>
  );
}

export function BoardPage() {
  const b = useAsync(() => hall.board(), [], 30000);
  return (
    <section className="panel parchment">
      <h1>All-time board</h1>
      {b.error && <p className="error">{b.error}</p>}
      <Board rows={b.data ?? []} limit={500} />
    </section>
  );
}
