import { FAUCET_URL, HALL_PATH, gnowebLink } from "../config";
import * as hall from "../lib/hall";
import { useAsync } from "../lib/useAsync";
import { Grade, Rule, Vault } from "../components/Art";
import { Board, Feed } from "../components/Standings";

export function Lobby() {
  const ch = useAsync(hall.challenges, [], 20000);
  const seasons = useAsync(hall.seasons, [], 60000);
  const season = seasons.data?.[seasons.data.length - 1];
  const board = useAsync(() => (season ? hall.board(season.number) : Promise.resolve([])), [season?.number], 20000);
  const feed = useAsync(hall.feed, [], 20000);
  const everyone = useAsync(() => hall.board(), [], 60000);
  const names = Object.fromEntries((everyone.data ?? []).map((r) => [r.player, r.name]));

  return (
    <>
      <section className="hero">
        <Vault />
        <div className="hero-copy">
          <p className="eyebrow">A capture-the-flag wargame for Gno</p>
          <h1>The Cellar</h1>
          <p className="lede">
            Eight live realms on gno.land, each with a flaw that teaches one thing about how Gno really works.
            Break them from your wallet or from a realm you deploy, then claim the flag in the hall.
          </p>
          {season && (
            <p className="season-banner">
              Season {season.number}: <em>{season.name}</em> · {season.claims} flags claimed
            </p>
          )}
          <div className="actions">
            <a className="btn" href="#/c/label">
              Start with The Forged Label
            </a>
            <a className="btn-quiet" href="#/guide">
              How to play
            </a>
          </div>
        </div>
      </section>

      <section className="panel parchment">
        <h2>Your first flag in five minutes</h2>
        <ol className="steps">
          <li>
            Install <a href="https://adena.app" target="_blank" rel="noreferrer">Adena</a> and create an account.
          </li>
          <li>
            Ask the <a href={FAUCET_URL} target="_blank" rel="noreferrer">faucet</a> for testnet GNOT on the Onyx network.
          </li>
          <li>Connect your wallet here (top right). Cellar switches Adena to the right network.</li>
          <li>
            Open <a href="#/c/label">The Forged Label</a>, read the realm's source, and make the cellar master read a seal she never wrote.
          </li>
        </ol>
      </section>

      <Rule />
      <section>
        <h2 className="section-title">The racks</h2>
        {ch.error && <p className="error">The hall did not answer: {ch.error}</p>}
        <div className="racks">
          {ch.data?.filter((c) => c.status === "listed").map((c) => (
            <a key={c.slug} className={`cask cask-${c.difficulty.toLowerCase()}`} href={`#/c/${c.slug}`}>
              <img src={`${import.meta.env.BASE_URL}badges/${c.official ? c.slug : "community"}.svg`} alt="" className="cask-art" />
              <span className="cask-title">{c.title}</span>
              <Grade level={c.difficulty} />
              <span className="cask-meta">{c.category}</span>
              <span className="cask-stats">
                <strong>{c.value}</strong> pts · {c.solves} {c.solves === 1 ? "solver" : "solvers"}
              </span>
              <span className="cask-blood">{c.firstBlood ? `First blood: ${names[c.firstBlood] ?? hall.shortAddr(c.firstBlood)}` : "Untouched"}</span>
              {!c.official && <span className="tag">community</span>}
            </a>
          ))}
          {!ch.data && !ch.error && <p className="muted">Lighting the lanterns…</p>}
        </div>
      </section>

      <div className="columns">
        <section className="panel parchment">
          <h2>Standings this season</h2>
          <Board rows={board.data ?? []} />
          <p className="small">
            <a href="#/board">All-time board</a> · <a href={gnowebLink(HALL_PATH)} target="_blank" rel="noreferrer">The hall on gnoweb</a>
          </p>
        </section>
        <section className="panel parchment">
          <h2>Last pours</h2>
          <Feed solves={feed.data ?? []} titles={Object.fromEntries((ch.data ?? []).map((c) => [c.slug, c.title]))} />
        </section>
      </div>
    </>
  );
}
