import { CHAIN_ID, FAUCET_URL, FLAG_PATH, HALL_PATH, REPO_URL, RPC_URL, gnowebLink, realmPath } from "../config";
import { Cli, gnokeyCall } from "../components/Tx";
import { CodeEditor } from "../components/Code";
import { Rule } from "../components/Art";
import { Link, useTitle } from "../lib/router";

const sections = [
  ["setup", "Set up Adena"],
  ["faucet", "Get testnet GNOT"],
  ["kinds", "Two kinds of challenge"],
  ["terminal", "Playing from a terminal"],
  ["scoring", "Scoring"],
  ["badges", "Badges and seasons"],
  ["concepts", "What you will learn"],
  ["fair", "Fair play"],
];

export function LearnPage() {
  useTitle("Learn");
  return (
    <div className="docs">
      <nav className="toc" aria-label="On this page">
        <p className="eyebrow">Learn</p>
        <ol>
          {sections.map(([id, title]) => (
            <li key={id}>
              <a href={`#${id}`}>{title}</a>
            </li>
          ))}
        </ol>
      </nav>
      <article className="panel parchment prose">
        <h1>How to play</h1>
        <p>
          Every challenge in the Cellar is a realm deployed on the gno.land Onyx testnet with a flaw left in on purpose. You win a flag by
          making the realm record a capture in your name, and you score it by claiming it in the hall, the scoreboard realm.
        </p>

        <h2 id="setup">Set up Adena</h2>
        <ol>
          <li>
            Install the <a href="https://adena.app" target="_blank" rel="noreferrer">Adena</a> browser extension and create an account. Keep
            the recovery phrase offline.
          </li>
          <li>
            Press <strong>Connect</strong> at the top of any page. Cellar asks Adena for your address and to switch to <code>{CHAIN_ID}</code>.
          </li>
          <li>
            If Adena does not know the network yet, add it by hand: chain id <code>{CHAIN_ID}</code>, RPC <code>{RPC_URL}</code>.
          </li>
        </ol>

        <h2 id="faucet">Get testnet GNOT</h2>
        <p>
          Request GNOT at the <a href={FAUCET_URL} target="_blank" rel="noreferrer">faucet</a>, choosing the Onyx faucet. Testnet GNOT has no
          value. What you will spend:
        </p>
        <ul>
          <li>A call costs a few hundredths of a GNOT in gas.</li>
          <li>A first claim locks about 0.7 GNOT of storage deposit in the hall (the badge, your profile, your solve).</li>
          <li>A solution realm locks roughly 0.3 to 0.6 GNOT, depending on its size.</li>
        </ul>

        <h2 id="kinds">Two kinds of challenge</h2>
        <p>
          <strong>Wallet challenges</strong> are played with plain calls. Each challenge page has a form per function, and the exact{" "}
          <code>gnokey</code> command beside it.
        </p>
        <p>
          <strong>Realm challenges</strong> need code of your own on chain, because some things only another realm can do: call a
          non-crossing function, embed a type, hand over a closure. The challenge page gives you an editor with a skeleton. Deploy it under{" "}
          <code>gno.land/r/&lt;your-address&gt;/…</code>, then call its <code>Solve</code>. Anything your realm does is credited to the
          owner of its namespace, which the chain guarantees is you. Packages are permanent, so every deploy needs a fresh name.
        </p>
        <p>
          When a challenge says <em>Captured</em>, press <strong>Claim in the hall</strong>, or call <code>hall.Claim</code> from your
          realm in the same transaction.
        </p>

        <h2 id="terminal">Playing from a terminal</h2>
        <p>
          Install <code>gnokey</code> from the gno v1.8.0 release (the version Onyx runs), create a key with <code>gnokey add</code>, fund
          it, and every action is one command:
        </p>
        <Cli command={`gnokey query vm/qfile -data ${realmPath("label")} -remote ${RPC_URL}`} />
        <Cli command={gnokeyCall(HALL_PATH, "Claim", ["label"])} />
        <p>
          gnoweb is a complete client too: the <a href={gnowebLink(HALL_PATH)} target="_blank" rel="noreferrer">hall</a> renders the
          challenges, standings, players and seasons.
        </p>

        <h2 id="scoring">Scoring</h2>
        <ul>
          <li>
            Easy challenges start at <strong>100</strong> points, Medium at <strong>250</strong>, Hard at <strong>500</strong>.
          </li>
          <li>
            Values follow the CTFd dynamic curve: they fall with the square of the number of solvers after the first, and settle at two
            fifths of the start after 20 solvers. The current value applies to every solver, so early flags lose a little as the crowd
            arrives.
          </li>
          <li>The first solver earns a tenth of the starting value on top: first blood.</li>
          <li>Ties go to whoever reached the score first.</li>
        </ul>

        <h2 id="badges">Badges and seasons</h2>
        <p>
          Every solve mints a GRC721 badge from the hall's <code>CELLAR</code> collection: the challenge's medallion, or the oxblood
          first-blood medallion for the first solver. The hall exposes no transfer, so badges stay with the player who earned them.
        </p>
        <p>
          Seasons keep their own standings. When a season closes, its top three receive season medallions, and new challenges usually open
          with the next one. Set a display name with <code>hall.SetHandle</code>.
        </p>

        <h2 id="concepts">What you will learn</h2>
        <p>Each challenge is built on a behaviour the Gno documentation describes and warns about:</p>
        <ul>
          <li>
            Crossing functions, <code>cur realm</code> and <code>cross</code>: the{" "}
            <a href="https://docs.gno.land/resources/gno-interrealm-v2" target="_blank" rel="noreferrer">interrealm specification</a>.
          </li>
          <li>
            Readonly taint, borrow rules, interface checks, payments:{" "}
            <a href="https://docs.gno.land/resources/gno-security-guide" target="_blank" rel="noreferrer">the security guide</a>.
          </li>
          <li>
            Integer, panic and interface semantics shared with Go:{" "}
            <a href="https://docs.gno.land/resources/go-gno-compatibility" target="_blank" rel="noreferrer">Go compatibility</a>.
          </li>
        </ul>

        <h2 id="fair">Fair play</h2>
        <p>
          The chain is public, so other players' solution realms are readable by anyone who goes looking. Cellar works like other
          public-chain wargames: the flag is the learning. Reference solutions are kept private and only their hashes are published in the{" "}
          <a href={REPO_URL} target="_blank" rel="noreferrer">repository</a>.
        </p>
        <Rule />
        <p className="center">
          <Link className="btn" to="/challenges">
            To the racks
          </Link>
        </p>
      </article>
    </div>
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
  useTitle("Author a challenge");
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
