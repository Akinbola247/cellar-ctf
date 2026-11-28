import { CHAIN_ID, REPO_URL, isLocal } from "./config";
import { hasAdena } from "./lib/adena";
import { shortAddr } from "./lib/hall";
import { Link, useRoute, useTitle } from "./lib/router";
import { useWallet } from "./lib/wallet";
import { Hatching, Mark } from "./components/Art";
import { Landing } from "./pages/Landing";
import { ChallengesPage } from "./pages/Challenges";
import { ChallengePage } from "./pages/Challenge";
import { LeaderboardPage } from "./pages/Leaderboard";
import { PlayerPage } from "./pages/Player";
import { SolvesPage } from "./pages/Solves";
import { AuthorPage, LearnPage } from "./pages/Guides";

const NAV: [string, string][] = [
  ["/challenges", "Challenges"],
  ["/leaderboard", "Leaderboard"],
  ["/solves", "Solves"],
  ["/learn", "Learn"],
  ["/author", "Author"],
];

function Page({ route }: { route: string[] }) {
  const [head, arg] = route;
  switch (head) {
    case undefined:
      return <Landing />;
    case "challenges":
      return arg ? <ChallengePage slug={arg} /> : <ChallengesPage />;
    case "players":
      return arg ? <PlayerPage who={arg} /> : <LeaderboardPage />;
    case "leaderboard":
      return <LeaderboardPage />;
    case "solves":
      return <SolvesPage />;
    case "learn":
      return <LearnPage />;
    case "author":
      return <AuthorPage />;
    default:
      return <NotFound />;
  }
}

function NotFound() {
  useTitle("Nothing on this shelf");
  return (
    <section className="panel parchment prose center">
      <h1>Nothing on this shelf</h1>
      <p>This corner of the cellar is empty.</p>
      <Link className="btn" to="/">
        Back to the hall
      </Link>
    </section>
  );
}

function WalletButton() {
  const { address, connecting, error, connectWallet } = useWallet();
  if (address)
    return (
      <Link className="wallet connected" to={`/players/${address}`} title="Your profile">
        {shortAddr(address)}
      </Link>
    );
  return (
    <span className="wallet-wrap">
      <button className="wallet" onClick={connectWallet} disabled={connecting}>
        {connecting ? "Connecting…" : hasAdena() ? "Connect Adena" : "Connect wallet"}
      </button>
      {error && <span className="wallet-error">{error}</span>}
    </span>
  );
}

export function App() {
  const route = useRoute();
  const section = `/${route[0] ?? ""}`;
  return (
    <>
      <Hatching />
      <header className="topbar">
        <Link to="/" className="brand" aria-label="Cellar home">
          <Mark size={38} />
          <span className="wordmark">Cellar</span>
        </Link>
        <nav aria-label="Main">
          {NAV.map(([to, label]) => (
            <Link key={to} to={to} aria-current={section === to || (to === "/leaderboard" && section === "/players") ? "page" : undefined}>
              {label}
            </Link>
          ))}
        </nav>
        <WalletButton />
      </header>
      {isLocal && <p className="local-banner">Local gnodev ({CHAIN_ID})</p>}
      <main>
        <Page route={route} />
      </main>
      <footer>
        <Mark size={22} />
        <nav aria-label="Footer">
          {NAV.map(([to, label]) => (
            <Link key={to} to={to}>
              {label}
            </Link>
          ))}
        </nav>
        <span>
          Runs on the gno.land {CHAIN_ID} testnet · <a href={REPO_URL}>source</a>
        </span>
      </footer>
    </>
  );
}
