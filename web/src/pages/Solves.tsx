import * as hall from "../lib/hall";
import { useTitle } from "../lib/router";
import { useAsync } from "../lib/useAsync";
import { Feed } from "../components/Standings";

export function SolvesPage() {
  useTitle("Solves");
  const feed = useAsync(hall.feed, [], 10000);
  const ch = useAsync(hall.challenges, []);
  const titles = Object.fromEntries((ch.data ?? []).map((c) => [c.slug, c.title]));
  const bloods = (feed.data ?? []).filter((s) => s.firstBlood).length;

  return (
    <>
      <header className="page-head">
        <p className="eyebrow">Refreshes every ten seconds</p>
        <h1>Last pours</h1>
        <p className="lede">
          Every claim the hall has recorded, newest first: the block it landed in, who broke what, and what it is worth to them today.
          {feed.data && ` ${feed.data.length} solves, ${bloods} of them first blood.`}
        </p>
      </header>
      <section className="panel parchment">
        {feed.error && <p className="error">{feed.error}</p>}
        <Feed solves={feed.data ?? []} titles={titles} limit={50} />
      </section>
    </>
  );
}
