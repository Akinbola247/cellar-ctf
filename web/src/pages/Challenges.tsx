import { HALL_PATH, gnowebLink } from "../config";
import * as hall from "../lib/hall";
import { Link, useTitle } from "../lib/router";
import { useAsync } from "../lib/useAsync";
import { Racks } from "../components/Racks";

const grades: hall.Difficulty[] = ["Easy", "Medium", "Hard"];
const blurb: Record<hall.Difficulty, string> = {
  Easy: "Played from your wallet. A good first evening.",
  Medium: "Some need a realm of your own.",
  Hard: "Code of your own, and a careful read of the interrealm spec.",
};

export function ChallengesPage() {
  useTitle("Challenges");
  const ch = useAsync(hall.challenges, [], 20000);
  const board = useAsync(() => hall.board(), [], 60000);
  const names = Object.fromEntries((board.data ?? []).map((r) => [r.player, r.name]));
  const official = (ch.data ?? []).filter((c) => c.official && c.status === "listed");
  const community = (ch.data ?? []).filter((c) => !c.official && c.status === "listed");
  const pending = (ch.data ?? []).filter((c) => c.status === "pending");

  return (
    <>
      <header className="page-head">
        <p className="eyebrow">Season one</p>
        <h1>The racks</h1>
        <p className="lede">
          Every challenge is a live realm. Its page has the brief, the source as deployed, the calls you can make, an editor for your own
          realm when you need one, and Barkeep.
        </p>
      </header>
      {ch.error && <p className="error">The hall did not answer: {ch.error}</p>}
      {!ch.data && !ch.error && <p className="muted">Lighting the lanterns…</p>}
      {grades.map((g) => {
        const list = official.filter((c) => c.difficulty === g);
        if (list.length === 0) return null;
        return (
          <section key={g} className="grade-section">
            <h2 className="section-title">{g}</h2>
            <p className="center muted">{blurb[g]}</p>
            <Racks list={list} names={names} />
          </section>
        );
      })}
      <section className="grade-section">
        <h2 className="section-title">Community cellar</h2>
        <p className="center muted">
          Written by players with the flag package. <Link to="/author">Write one</Link>.
        </p>
        {community.length > 0 ? <Racks list={community} names={names} /> : <p className="center muted">None listed yet.</p>}
        {pending.length > 0 && (
          <p className="center small">
            {pending.length} awaiting review on <a href={gnowebLink(HALL_PATH, ":community")} target="_blank" rel="noreferrer">the hall</a>.
          </p>
        )}
      </section>
    </>
  );
}
