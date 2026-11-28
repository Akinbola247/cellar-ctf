import { FAUCET_URL } from "../config";
import * as hall from "../lib/hall";
import { Link, useTitle } from "../lib/router";
import { useAsync } from "../lib/useAsync";
import { Rule, Vault } from "../components/Art";
import { Racks } from "../components/Racks";
import { Board, Feed } from "../components/Standings";

export function Landing() {
  useTitle("");
  const ch = useAsync(hall.challenges, [], 30000);
  const seasons = useAsync(hall.seasons, [], 60000);
  const season = seasons.data?.[seasons.data.length - 1];
  const board = useAsync(() => (season ? hall.board(season.number) : Promise.resolve([])), [season?.number], 30000);
  const feed = useAsync(hall.feed, [], 30000);
  const everyone = useAsync(() => hall.board(), [], 60000);
  const names = Object.fromEntries((everyone.data ?? []).map((r) => [r.player, r.name]));
  const listed = (ch.data ?? []).filter((c) => c.status === "listed");
  const titles = Object.fromEntries(listed.map((c) => [c.slug, c.title]));

  return (
    <>
      <section className="hero">
        <Vault />
        <div className="hero-copy">
          <p className="eyebrow">A capture-the-flag wargame for Gno</p>
          <h1>The Cellar</h1>
          <p className="lede">
            Live realms on the gno.land testnet, each with a flaw left in on purpose. Every flaw teaches one thing about how Gno
            really works. Break them from your wallet or from a realm you deploy, then claim the flag in the hall.
          </p>
          {season && (
            <p className="season-banner">
              Season {season.number}: <em>{season.name}</em> · {listed.length} challenges open · {season.claims} flags claimed
            </p>
          )}
          <div className="actions">
            <Link className="btn" to="/challenges/label">
              Play the first challenge
            </Link>
            <Link className="btn-quiet" to="/challenges">
              See all challenges
            </Link>
          </div>
        </div>
      </section>

      <section className="pillars">
        {[
          ["Break", "Read a realm's source straight from the chain, find the flaw, and exploit it from your wallet or your own realm."],
          ["Claim", "The hall asks the challenge whether you really captured it. It never takes your word for it."],
          ["Climb", "Points decay as others solve, first blood pays a bonus, and every solve mints a GRC721 badge."],
        ].map(([title, text]) => (
          <div key={title} className="pillar">
            <h2>{title}</h2>
            <p>{text}</p>
          </div>
        ))}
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
          <li>Connect your wallet here. Cellar switches Adena to the right network.</li>
          <li>
            Open <Link to="/challenges/label">The Forged Label</Link>, read the realm's source, and make the cellar master read a seal she never wrote.
          </li>
        </ol>
        <p className="small">
          More in <Link to="/learn">Learn</Link>: wallet setup, playing from a terminal, and the scoring rules.
        </p>
      </section>

      <Rule />
      <section>
        <h2 className="section-title">Start here</h2>
        <Racks list={listed.filter((c) => c.difficulty === "Easy" && c.official)} names={names} />
        <p className="center">
          <Link to="/challenges">All {listed.length} challenges</Link>
        </p>
      </section>

      <div className="columns">
        <section className="panel parchment">
          <h2>Standings this season</h2>
          <Board rows={board.data ?? []} limit={5} />
          <p className="small">
            <Link to="/leaderboard">Full leaderboard</Link>
          </p>
        </section>
        <section className="panel parchment">
          <h2>Last pours</h2>
          <Feed solves={feed.data ?? []} titles={titles} limit={5} />
          <p className="small">
            <Link to="/solves">Every solve</Link>
          </p>
        </section>
      </div>
    </>
  );
}
