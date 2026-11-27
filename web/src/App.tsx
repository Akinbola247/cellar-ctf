import { useEffect, useState } from "react";
import { CHAIN_ID, REPO_URL, isLocal } from "./config";
import { hasAdena } from "./lib/adena";
import { shortAddr } from "./lib/hall";
import { useWallet } from "./lib/wallet";
import { Hatching, Mark } from "./components/Art";
import { Lobby } from "./pages/Lobby";
import { ChallengePage } from "./pages/Challenge";
import { BoardPage, PlayerPage } from "./pages/Player";
import { AuthorPage, GuidePage } from "./pages/Guides";

function useRoute(): string[] {
  const read = () => window.location.hash.replace(/^#\/?/, "").split("/").filter(Boolean);
  const [route, setRoute] = useState(read);
  useEffect(() => {
    const on = () => {
      setRoute(read());
      window.scrollTo(0, 0);
    };
    window.addEventListener("hashchange", on);
    return () => window.removeEventListener("hashchange", on);
  }, []);
  return route;
}

function Page({ route }: { route: string[] }) {
  const [head, arg] = route;
  switch (head) {
    case "c":
      return <ChallengePage slug={arg} />;
    case "p":
      return <PlayerPage who={arg} />;
    case "board":
      return <BoardPage />;
    case "guide":
      return <GuidePage />;
    case "author":
      return <AuthorPage />;
    default:
      return <Lobby />;
  }
}

function WalletButton() {
  const { address, connecting, error, connectWallet } = useWallet();
  if (address)
    return (
      <a className="wallet connected" href={`#/p/${address}`}>
        {shortAddr(address)}
      </a>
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
  return (
    <>
      <Hatching />
      <header className="topbar">
        <a href="#/" className="brand">
          <Mark size={38} />
          <span className="wordmark">Cellar</span>
        </a>
        <nav>
          <a href="#/">Lobby</a>
          <a href="#/guide">How to play</a>
          <a href="#/author">Author</a>
        </nav>
        <WalletButton />
      </header>
      {isLocal && <p className="local-banner">Local gnodev ({CHAIN_ID})</p>}
      <main>
        <Page route={route} />
      </main>
      <footer>
        <Mark size={22} />
        <span>
          Cellar runs on the gno.land {CHAIN_ID} testnet. Code: <a href={REPO_URL}>{REPO_URL.replace("https://", "")}</a>
        </span>
      </footer>
    </>
  );
}
