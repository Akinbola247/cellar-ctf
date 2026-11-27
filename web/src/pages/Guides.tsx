import { FAUCET_URL, FLAG_PATH, HALL_PATH, REPO_URL, gnowebLink } from "../config";
import { CodeEditor } from "../components/Code";
import { Rule } from "../components/Art";

export function GuidePage() {
  return (
    <article className="panel parchment prose">
      <h1>How to play</h1>
      <p>
        Every challenge in the Cellar is a realm deployed on the gno.land Onyx testnet with a flaw left in on purpose. You
        win a flag by making the realm record a capture in your name, and you score it by claiming it in the hall.
      </p>
      <h2>Set up</h2>
      <ol>
        <li>
          Install the <a href="https://adena.app" target="_blank" rel="noreferrer">Adena</a> wallet and create an account.
        </li>
        <li>
          Get testnet GNOT from the <a href={FAUCET_URL} target="_blank" rel="noreferrer">faucet</a> (Onyx). A first claim locks about
          0.7 GNOT of storage deposit, and a deployed solution realm a little more.
        </li>
        <li>Press Connect at the top of this page. Cellar asks Adena to switch to the Onyx network.</li>
      </ol>
      <h2>Two kinds of challenge</h2>
      <p>
        <strong>Wallet challenges</strong> are played with plain calls. Each challenge page has a form per function, and the
        exact <code>gnokey</code> command if you prefer a terminal.
      </p>
      <p>
        <strong>Realm challenges</strong> need code of your own on chain, because some things only another realm can do. The
        page gives you an editor with a skeleton. Deploy it under <code>gno.land/r/&lt;your-address&gt;/…</code>, then call
        its <code>Solve</code>. Anything your realm does is credited to the owner of its namespace, which the chain
        guarantees is you.
      </p>
      <h2>Scoring</h2>
      <ul>
        <li>Easy challenges start at 100 points, Medium at 250, Hard at 500.</li>
        <li>
          Values fall as more players solve them, along the CTFd curve: with the square of the solve count, down to two fifths of
          the start after 20 solves. The value applies to every solver, so early flags lose a little as the crowd arrives.
        </li>
        <li>The first solver of each challenge earns a tenth of its starting value as first blood, and a first-blood badge.</li>
        <li>Seasons keep their own standings. When a season closes, its top three get season badges.</li>
      </ul>
      <h2>Fair play</h2>
      <p>
        The chain is public, so other players' solution realms are readable by anyone who goes looking. Cellar works like
        other public-chain wargames: the flag is the learning. Reference solutions are kept private and only their hashes
        are published in the repository.
      </p>
      <Rule />
      <p>
        The hall on gnoweb: <a href={gnowebLink(HALL_PATH)} target="_blank" rel="noreferrer">{HALL_PATH}</a>
      </p>
    </article>
  );
}

const example = `// Package riddle is a community challenge for the Cellar.
package riddle

import (
\t"${FLAG_PATH}"
\t"${HALL_PATH}"
)

var info = flag.Info{
\tSlug:       "riddle",
\tTitle:      "The Sommelier's Riddle",
\tDifficulty: flag.Medium,
\tCategory:   "your topic",
\tBrief:      "The story a player reads first, and what counts as winning.",
}

// captures records who broke the challenge. Keep it unexported.
var captures = flag.NewLedger()

type challenge struct{}

func (challenge) Info() flag.Info              { return info }
func (challenge) Captured(player address) bool { return captures.Captured(player) }

func init(cur realm) { hall.Enlist(cross(cur), challenge{}) }

// Attempt is where the puzzle lives. Credit the player with flag.MustPlayer,
// which also handles players acting through their own realms.
func Attempt(cur realm, answer string) {
\tplayer := flag.MustPlayer(cur.Previous())
\tif !solves(answer) {
\t\tpanic("riddle: not quite")
\t}
\tcaptures.Record(player)
}

func Render(_ string) string { return flag.Card(info, captures) }
`;

export function AuthorPage() {
  return (
    <article className="panel parchment prose">
      <h1>Author a challenge</h1>
      <p>
        The Cellar is open to new challenges. A challenge is any realm that imports <code>{FLAG_PATH}</code>, keeps a
        <code> flag.Ledger</code>, and enlists with the hall from its <code>init</code>. The hall lists it once the curator has
        reviewed it, and from then on its solves score, decay and earn badges like the official ones.
      </p>
      <div className="code-frame">
        <CodeEditor value={example} readOnly label="Example community challenge" />
      </div>
      <h2>What the package gives you</h2>
      <ul>
        <li>
          <code>flag.Challenge</code>, the two-method interface the hall consumes: <code>Info()</code> and <code>Captured(player)</code>.
        </li>
        <li>
          <code>flag.Ledger</code> to record captures with height and order. Never return a pointer to it: its methods mutate.
        </li>
        <li>
          <code>flag.MustPlayer(cur.Previous())</code> to credit the right person when a player calls from their own realm.
        </li>
        <li>
          <code>flag.Value</code>, <code>flag.Card</code> and <code>flag.Captures</code> if you run your own scoreboard or want
          the standard page header.
        </li>
      </ul>
      <h2>Review checklist</h2>
      <ol>
        <li>The flaw teaches a real Gno semantic, and the obvious path does not work.</li>
        <li>
          <code>Captured</code> is a pure read. The hall calls it on every claim.
        </li>
        <li>You ship tests that show the naive attack fails, and you keep your solution private.</li>
        <li>Your Render does not echo caller input unescaped, unless that is the lesson.</li>
      </ol>
      <p>
        Deploy, then open an issue on the <a href={REPO_URL} target="_blank" rel="noreferrer">repository</a> with the realm path.
        Pending challenges are visible at <a href={gnowebLink(HALL_PATH, ":community")} target="_blank" rel="noreferrer">the community cellar</a>.
      </p>
    </article>
  );
}
