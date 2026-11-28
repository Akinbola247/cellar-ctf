<p align="center"><img src="web/public/og.png" alt="Cellar: a capture-the-flag wargame for Gno, played on-chain" width="720"></p>

# Cellar

**A capture-the-flag wargame for Gno, played on-chain.**

Cellar is eight live realms on the gno.land **Onyx testnet** (`onyx-1`), each with a flaw left in on purpose. Every flaw teaches one thing about how Gno actually works: crossing functions, realm context versus storage context, readonly taint, interface sealing, the coin envelope, panics and recover, integer width, Render as an attack surface. You break a challenge from your wallet or from a realm you deploy, then claim the flag in the **hall**, a scoreboard realm that verifies the capture with the challenge itself, scores it on a decaying curve, and mints a GRC721 badge.

The hall is also a library. Anyone can write a challenge by importing `gno.land/p/<ns>/cellar/flag` and enlisting it; the curator reviews it and it joins the board. A community challenge written from a second account is already listed.

- **Play:** https://akinbola247.github.io/cellar-ctf/
- **Demo video:** [`demo/cellar-walkthrough.mp4`](demo/cellar-walkthrough.mp4) (2:42, recorded from the live site)
- **The hall on gnoweb:** https://onyx.testnets.gno.land/r/g15c02s5hhdny9uvr9za3xsyn9sw8p0klptrh6kf/cellar/hall
- **Realm path:** `gno.land/r/g15c02s5hhdny9uvr9za3xsyn9sw8p0klptrh6kf/cellar/hall`
- **Package path:** `gno.land/p/g15c02s5hhdny9uvr9za3xsyn9sw8p0klptrh6kf/cellar/flag`

Built with gno **v1.8.0**, the release Onyx runs (`v1.8.0-rc.1`, same commit `fc79041f4`). Onyx enforces namespaces and has no public username registry, so everything lives under the deployer's address namespace.

## Contents

- [How to play](#how-to-play)
- [The challenges](#the-challenges)
- [The site](#the-site)
- [Architecture](#architecture)
- [Packages and realms](#packages-and-realms)
- [Scoring](#scoring)
- [Author a challenge](#author-a-challenge)
- [Barkeep](#barkeep)
- [Testing](#testing)
- [Deployments](#deployments)
- [Fair play and solutions](#fair-play-and-solutions)
- [Roadmap](#roadmap)

## How to play

### Your first flag in five minutes

1. Install [Adena](https://adena.app) and create an account.
2. Get testnet GNOT at [faucet.gno.land](https://faucet.gno.land) (choose **Onyx**). A first claim locks about 0.7 GNOT of refundable storage deposit; a solution realm a little more.
3. Open [the site](https://akinbola247.github.io/cellar-ctf/) and press **Connect**. Cellar asks Adena to switch to `onyx-1`.
4. Open [**The Forged Label**](https://akinbola247.github.io/cellar-ctf/challenges/label/). Read the realm's source in the viewer (it is fetched from the chain), call its functions from the forms, and press **Claim in the hall** once the page says *Captured*.

Every action on the site also shows the equivalent `gnokey` command, and gnoweb is a complete client: the hall's `Render` has the lobby, challenge pages, player pages, the all-time board, seasons and the community cellar.

### From a terminal

```sh
# read a challenge
gnokey query vm/qfile -data gno.land/r/g15c02s5hhdny9uvr9za3xsyn9sw8p0klptrh6kf/cellar/label \
  -remote https://rpc.onyx.testnets.gno.land:443

# call it
gnokey maketx call -pkgpath gno.land/r/g15c02s5hhdny9uvr9za3xsyn9sw8p0klptrh6kf/cellar/label \
  -func Inspect -gas-fee 40000ugnot -gas-wanted 30000000 \
  -chainid onyx-1 -remote https://rpc.onyx.testnets.gno.land:443 YOUR_KEY

# claim
gnokey maketx call -pkgpath gno.land/r/g15c02s5hhdny9uvr9za3xsyn9sw8p0klptrh6kf/cellar/hall \
  -func Claim -args label -gas-fee 40000ugnot -gas-wanted 30000000 \
  -chainid onyx-1 -remote https://rpc.onyx.testnets.gno.land:443 YOUR_KEY
```

### Wallet challenges and realm challenges

Three challenges are played with plain calls. The other five need code of your own on chain, because some things only another realm can do: call a non-crossing function, embed a type, pass a closure. Deploy a realm under `gno.land/r/<your-address>/…` and call its function; the `flag` package credits whatever a realm does to the owner of its namespace, which the chain guarantees is you. The site has an editor with a skeleton for each of these and deploys it through Adena (`MsgAddPackage`).

## The challenges

| # | Challenge | Grade | What it teaches | Played from |
|---|---|---|---|---|
| 1 | [The Forged Label](https://onyx.testnets.gno.land/r/g15c02s5hhdny9uvr9za3xsyn9sw8p0klptrh6kf/cellar/label) | Easy | Render output is a document; caller text inside it must be sanitized | wallet |
| 2 | [Cask Strength](https://onyx.testnets.gno.land/r/g15c02s5hhdny9uvr9za3xsyn9sw8p0klptrh6kf/cellar/cask) | Easy | fixed-width integer arithmetic | wallet |
| 3 | [The Spilled Flight](https://onyx.testnets.gno.land/r/g15c02s5hhdny9uvr9za3xsyn9sw8p0klptrh6kf/cellar/flight) | Medium | panic, recover, and which state changes survive | wallet |
| 4 | [The Back Stair](https://onyx.testnets.gno.land/r/g15c02s5hhdny9uvr9za3xsyn9sw8p0klptrh6kf/cellar/stair) | Medium | crossing versus non-crossing functions | your realm |
| 5 | [The Open Rack](https://onyx.testnets.gno.land/r/g15c02s5hhdny9uvr9za3xsyn9sw8p0klptrh6kf/cellar/rack) | Medium | readonly taint and storage authority of `/p/` objects | your realm |
| 6 | [Counterfeit Vintage](https://onyx.testnets.gno.land/r/g15c02s5hhdny9uvr9za3xsyn9sw8p0klptrh6kf/cellar/vintage) | Hard | interface sealing and method promotion | your realm |
| 7 | [The Empty Till](https://onyx.testnets.gno.land/r/g15c02s5hhdny9uvr9za3xsyn9sw8p0klptrh6kf/cellar/till) | Hard | native coins and the send envelope | your realm |
| 8 | [Borrowed Livery](https://onyx.testnets.gno.land/r/g15c02s5hhdny9uvr9za3xsyn9sw8p0klptrh6kf/cellar/livery) | Hard | realm context versus storage context | your realm |
| + | [The Corkscrew](https://onyx.testnets.gno.land/r/g1zkzjmyveh7euq83h5zhnhj6mg0d7kr35nphzd2/corkscrew) (community) | Easy | `avl.Tree` key order | wallet |

Each flaw is one the Gno documentation itself warns about (see the [security guide](https://docs.gno.land/resources/gno-security-guide) and the [interrealm spec](https://docs.gno.land/resources/gno-interrealm-v2)). Every challenge ships tests showing that the obvious approach fails, and each one was solved end to end on the testnet by the test accounts.

## The site

A multipage static site on GitHub Pages, in the same woodcut-and-parchment identity as the badges and logo. Every route is a real HTML file (prerendered at build time with its own title and description), so deep links and refreshes work; unknown paths fall back to `404.html`, which boots the same app.

| Route | Page |
|---|---|
| [`/`](https://akinbola247.github.io/cellar-ctf/) | landing: what Cellar is, the current season, the first challenges, standings and last solves |
| [`/challenges`](https://akinbola247.github.io/cellar-ctf/challenges/) | every challenge by grade, plus the community cellar |
| [`/challenges/<slug>`](https://akinbola247.github.io/cellar-ctf/challenges/livery/) | one challenge: brief, source as deployed, call forms, solution-realm editor with deploy and Solve, capture status, claim, Barkeep |
| [`/leaderboard`](https://akinbola247.github.io/cellar-ctf/leaderboard/) | season and all-time standings, season history |
| [`/players/<address>`](https://akinbola247.github.io/cellar-ctf/players/g1zkzjmyveh7euq83h5zhnhj6mg0d7kr35nphzd2/) | profile: points, flags, GRC721 badges |
| [`/solves`](https://akinbola247.github.io/cellar-ctf/solves/) | live feed of claims |
| [`/learn`](https://akinbola247.github.io/cellar-ctf/learn/) | Adena setup, faucet, both kinds of challenge, terminal play, scoring, badges and seasons |
| [`/author`](https://akinbola247.github.io/cellar-ctf/author/) | writing a community challenge with the flag package |

Append `?rpc=http://127.0.0.1:26657&chain=dev&web=http://127.0.0.1:8888` to point the site at a local gnodev. Build: `cd web && npm ci && npm run build` (art, typecheck, bundle, prerender); publish: `scripts/publish-site.sh`.

## Architecture

```mermaid
flowchart LR
  subgraph chain["gno.land Onyx testnet"]
    flag["p/…/cellar/flag<br/>Challenge interface, Ledger,<br/>Player, Value curve"]
    hall["r/…/cellar/hall<br/>registry, claims, scoring,<br/>seasons, GRC721 badges,<br/>Render + JSON pages"]
    ch["8 challenge realms<br/>r/…/cellar/label … livery<br/>(+ steward)"]
    com["community realms<br/>r/&lt;author&gt;/…"]
    sol["player solution realms<br/>r/&lt;player&gt;/…"]
    ch -- "import" --> flag
    com -- "import" --> flag
    hall -- "import" --> flag
    ch -- "init: Enlist(cross)" --> hall
    com -- "init: Enlist(cross)" --> hall
    hall -- "Claim: Captured(player)?" --> ch
    sol -- "exploit" --> ch
    sol -- "Claim(cross)" --> hall
  end
  web["Cellar site<br/>(GitHub Pages)"] -- "vm/qrender, vm/qfile, vm/qeval" --> chain
  adena["Adena wallet"] -- "MsgCall, MsgAddPackage" --> chain
  web --> adena
  web -.-> llm["Barkeep<br/>WebLLM in the browser"]
  gnoweb["gnoweb"] -- "Render" --> hall
```

- **Challenges push, the hall verifies.** A challenge realm enlists itself from `init(cur realm)` with `hall.Enlist(cross(cur), challenge{})`. The hall keys it by the caller's package path, so a realm can only enlist itself. Challenges under the Cellar namespace are listed at once; others wait for the curator.
- **Claims are pull.** `hall.Claim(cross(cur), slug)` asks the challenge `Captured(player)`. The hall never takes the player's word. `Captured` runs in the challenge's realm (borrow rule #1), so it cannot write hall state.
- **Players are namespaces.** `flag.Player(cur.Previous())` credits a user call to the user, and a call from a realm at `gno.land/r/<g1…>/…` to that address. Name-based deploy authorization on Onyx makes this unforgeable.
- **Render is the API.** The hall serves markdown for gnoweb and JSON for the site under `api/…` (`challenges`, `board`, `board-<n>`, `feed`, `seasons`, `player-<addr>`), so the site needs nothing but RPC queries.

## Packages and realms

| Path | What it is | gnoweb |
|---|---|---|
| `gno.land/p/g15c0…h6kf/cellar/flag` | Challenge interface, capture `Ledger`, `Player` crediting, `Value` curve, `Card`/`Captures` helpers | [source](https://onyx.testnets.gno.land/p/g15c02s5hhdny9uvr9za3xsyn9sw8p0klptrh6kf/cellar/flag$source) |
| `gno.land/r/g15c0…h6kf/cellar/hall` | registry, claims, scoring, seasons, handles, GRC721 badges, Render + JSON | [hall](https://onyx.testnets.gno.land/r/g15c02s5hhdny9uvr9za3xsyn9sw8p0klptrh6kf/cellar/hall) |
| `gno.land/r/g15c0…h6kf/cellar/label` | challenge 1 | [label](https://onyx.testnets.gno.land/r/g15c02s5hhdny9uvr9za3xsyn9sw8p0klptrh6kf/cellar/label) |
| `gno.land/r/g15c0…h6kf/cellar/cask` | challenge 2 | [cask](https://onyx.testnets.gno.land/r/g15c02s5hhdny9uvr9za3xsyn9sw8p0klptrh6kf/cellar/cask) |
| `gno.land/r/g15c0…h6kf/cellar/flight` | challenge 3 | [flight](https://onyx.testnets.gno.land/r/g15c02s5hhdny9uvr9za3xsyn9sw8p0klptrh6kf/cellar/flight) |
| `gno.land/r/g15c0…h6kf/cellar/stair` | challenge 4 | [stair](https://onyx.testnets.gno.land/r/g15c02s5hhdny9uvr9za3xsyn9sw8p0klptrh6kf/cellar/stair) |
| `gno.land/r/g15c0…h6kf/cellar/rack` | challenge 5 | [rack](https://onyx.testnets.gno.land/r/g15c02s5hhdny9uvr9za3xsyn9sw8p0klptrh6kf/cellar/rack) |
| `gno.land/r/g15c0…h6kf/cellar/vintage` | challenge 6 | [vintage](https://onyx.testnets.gno.land/r/g15c02s5hhdny9uvr9za3xsyn9sw8p0klptrh6kf/cellar/vintage) |
| `gno.land/r/g15c0…h6kf/cellar/till` | challenge 7 | [till](https://onyx.testnets.gno.land/r/g15c02s5hhdny9uvr9za3xsyn9sw8p0klptrh6kf/cellar/till) |
| `gno.land/r/g15c0…h6kf/cellar/livery` | challenge 8 | [livery](https://onyx.testnets.gno.land/r/g15c02s5hhdny9uvr9za3xsyn9sw8p0klptrh6kf/cellar/livery) |
| `gno.land/r/g15c0…h6kf/cellar/steward` | the realm challenge 8 revolves around | [steward](https://onyx.testnets.gno.land/r/g15c02s5hhdny9uvr9za3xsyn9sw8p0klptrh6kf/cellar/steward) |
| `gno.land/r/g1zkzj…hzd2/corkscrew` | community challenge from a second account | [corkscrew](https://onyx.testnets.gno.land/r/g1zkzjmyveh7euq83h5zhnhj6mg0d7kr35nphzd2/corkscrew) |

Source layout: `gno/p/flag`, `gno/r/<realm>`, `gno/community/corkscrew`, `web/` (site), `scripts/` (deploy, play-through, publish).

## Scoring

- Starting value by grade: **Easy 100, Medium 250, Hard 500**.
- Dynamic value, as in CTFd: `value = initial − (initial − floor) · n² / 20²` where `n` is the number of solvers after the first, settling at the **floor of two fifths** of the start after 20 solvers. The value applies to every solver, so early flags lose a little as others arrive.
- **First blood**: the first claimant of a challenge earns a tenth of its starting value on top, and the first-blood badge.
- **Seasons**: each season keeps its own standings. When the curator opens the next season, the top three of the closing one receive season badges. Solves always count all time.
- **Badges** (GRC721, collection `CELLAR`, via `gno.land/p/nt/grc721/v0`): `solve:<slug>:<address>`, `blood:<slug>` (replaces the solve badge for the first solver), `season:<n>:<rank>`. The hall exposes no transfer, so badges stay where they were minted. Artwork: `web/public/badges/`, served from the site.
- **Handles**: `hall.SetHandle(cur, "name")` from a wallet. Without one, the hall shows your gno.land username from `r/sys/users` if you have one, else a short address.

## Author a challenge

Import the package, keep a `flag.Ledger`, and enlist from `init`:

```go
// Package riddle is a community challenge for the Cellar.
package riddle

import (
	"gno.land/p/g15c02s5hhdny9uvr9za3xsyn9sw8p0klptrh6kf/cellar/flag"
	"gno.land/r/g15c02s5hhdny9uvr9za3xsyn9sw8p0klptrh6kf/cellar/hall"
)

var info = flag.Info{
	Slug:       "riddle",
	Title:      "The Sommelier's Riddle",
	Difficulty: flag.Medium,
	Category:   "your topic",
	Brief:      "The story a player reads first, and what counts as winning.",
}

var captures = flag.NewLedger() // never return a pointer to it

type challenge struct{}

func (challenge) Info() flag.Info              { return info }
func (challenge) Captured(player address) bool { return captures.Captured(player) }

func init(cur realm) { hall.Enlist(cross(cur), challenge{}) }

// Attempt is where your puzzle lives.
func Attempt(cur realm, answer string) {
	player := flag.MustPlayer(cur.Previous()) // credits players acting through their own realms too
	if !solves(answer) {
		panic("riddle: not quite")
	}
	captures.Record(player)
}

func Render(_ string) string { return flag.Card(info, captures) }
```

Deploy it and open an issue with the path; it shows up as *pending* on the hall's `:community` page until the curator calls `Approve`. [`gno/community/corkscrew`](gno/community/corkscrew) is a complete example, deployed from a second account and approved on the testnet. The `flag` package can also be used without the hall: `flag.Value` is the scoring curve and `flag.Card`/`flag.Captures` render a standard challenge page.

Review checklist: the flaw teaches a real Gno semantic and the obvious path fails; `Captured` is a pure read; the realm ships tests for the naive attack; Render escapes caller input unless that is the lesson.

## Barkeep

Barkeep is the hint companion on every challenge page. It is designed to work with **no paid AI API**:

- **In-browser model.** With WebGPU, the player can wake Barkeep: [WebLLM](https://github.com/mlc-ai/web-llm) downloads a small instruct model once (Qwen2.5 Coder 1.5B by default; Llama 3.2 1B and Qwen3 0.6B selectable), caches it, and runs it locally. Nothing leaves the browser.
- **Context.** It receives the challenge brief, the realm's production source fetched from the chain, and the player's current draft from the editor.
- **Socratic by construction.** The system prompt tells it to teach concepts, ask one guiding question at a time, and never produce exploit code, arguments or call sequences. The client additionally strips any fenced code block from its replies.
- **Deterministic fallback.** Without WebGPU, a three-rung *study ladder* points to the concept and the documentation section worth reading, from general to specific. It never states the flaw.
- **gnomcp (possible extension).** [gnomcp](https://mcp.gno.dev) exposes gno documentation and chain queries as MCP tools. An agent client connected to it could act as a Barkeep with live doc lookups; the same Socratic rules would apply. This is not wired into the site.

## Testing

```sh
. scripts/env.sh                      # gno v1.8.0 tools, project GNOHOME
for d in gno/p/flag gno/r/* gno/community/*; do (cd $d && gno mod download -remote-overrides gno.land=https://rpc.onyx.testnets.gno.land:443); done
gno lint ./gno/...
gno test ./gno/...
```

- `gno/p/flag`: validation, ledger order and heights, player crediting (user, address namespace, refused named namespace), scoring curve and monotonicity, render helpers.
- `gno/r/hall`: enlistment rules (official, community pending, self-only, duplicates, invalid info), claims (not captured, already claimed, retroactive decay, first blood, badges and URIs, claims from solution realms, refusal of non-address namespaces), retire, handles, seasons and podium badges, curation transfer, every Render page and every JSON endpoint, JSON escaping.
- Each challenge: the legitimate paths and the naive attacks (filetests for attacks that need an attacker realm: writing another realm's fields, knocking on the front door, calling the wardrobe directly, relaying without coins).
- **Solvability** is proven by private filetests (see below) that run each exploit and claim it in the hall, plus the testnet play-through.

Dependencies are fetched from Onyx itself, so tests run against the exact library code the chain has. CI definitions are in [`ci/github-workflows`](ci/github-workflows) (see [ci/README.md](ci/README.md) for why they are not active yet).

## Deployments

All on `onyx-1`. Deployer: `g15c02s5hhdny9uvr9za3xsyn9sw8p0klptrh6kf`. Transaction hashes are base64 as gnokey prints them; full log in [`deployments/onyx-1.log`](deployments/onyx-1.log).

| Package | Height | Tx hash |
|---|---:|---|
| [`gno.land/p/g15c02s5hhdny9uvr9za3xsyn9sw8p0klptrh6kf/cellar/flag`](https://onyx.testnets.gno.land/p/g15c02s5hhdny9uvr9za3xsyn9sw8p0klptrh6kf/cellar/flag) | 1457699 | `cnKGlk/kXJIpxmjkQ8dwa1xzB06kFYNr9HzSwzSoF4s=` |
| [`gno.land/r/g15c02s5hhdny9uvr9za3xsyn9sw8p0klptrh6kf/cellar/hall`](https://onyx.testnets.gno.land/r/g15c02s5hhdny9uvr9za3xsyn9sw8p0klptrh6kf/cellar/hall) | 1457709 | `PrU7ypC2KIKRkSL2ohI1IUFlYqM9xhFoU/Z90hEhl58=` |
| [`gno.land/r/g15c02s5hhdny9uvr9za3xsyn9sw8p0klptrh6kf/cellar/label`](https://onyx.testnets.gno.land/r/g15c02s5hhdny9uvr9za3xsyn9sw8p0klptrh6kf/cellar/label) | 1457720 | `BCkUF1nPyhZ7wJAaWn5HRfBIeSiMuRelhCx7zYOpSBo=` |
| [`gno.land/r/g15c02s5hhdny9uvr9za3xsyn9sw8p0klptrh6kf/cellar/cask`](https://onyx.testnets.gno.land/r/g15c02s5hhdny9uvr9za3xsyn9sw8p0klptrh6kf/cellar/cask) | 1457730 | `N0Yajd1LLX3r1N2SbDndUVdDaxQca94FB0gVaQga7uA=` |
| [`gno.land/r/g15c02s5hhdny9uvr9za3xsyn9sw8p0klptrh6kf/cellar/flight`](https://onyx.testnets.gno.land/r/g15c02s5hhdny9uvr9za3xsyn9sw8p0klptrh6kf/cellar/flight) | 1457740 | `KL9IImwMcBZDthWpAeC4wNMLOdyn7Lwx7ZM4G6oSRcM=` |
| [`gno.land/r/g15c02s5hhdny9uvr9za3xsyn9sw8p0klptrh6kf/cellar/stair`](https://onyx.testnets.gno.land/r/g15c02s5hhdny9uvr9za3xsyn9sw8p0klptrh6kf/cellar/stair) | 1457753 | `wNQMl/z7l+fFkRhvo+8pHZysPktwt5/wqaT9qD0npnw=` |
| [`gno.land/r/g15c02s5hhdny9uvr9za3xsyn9sw8p0klptrh6kf/cellar/rack`](https://onyx.testnets.gno.land/r/g15c02s5hhdny9uvr9za3xsyn9sw8p0klptrh6kf/cellar/rack) | 1457763 | `uSgtW41tLUcW9ZMVumZRlH6Lvf16bwHCJ559aU1X4ts=` |
| [`gno.land/r/g15c02s5hhdny9uvr9za3xsyn9sw8p0klptrh6kf/cellar/vintage`](https://onyx.testnets.gno.land/r/g15c02s5hhdny9uvr9za3xsyn9sw8p0klptrh6kf/cellar/vintage) | 1457773 | `aTUzGFKu4XbrtA8jlahOJP6bQ32+k8mF1uLdDEflP1U=` |
| [`gno.land/r/g15c02s5hhdny9uvr9za3xsyn9sw8p0klptrh6kf/cellar/till`](https://onyx.testnets.gno.land/r/g15c02s5hhdny9uvr9za3xsyn9sw8p0klptrh6kf/cellar/till) | 1457783 | `WS5eVWRtqfmcrFfEa707MIqW0UO2GwC9wS4gZtsxCKQ=` |
| [`gno.land/r/g15c02s5hhdny9uvr9za3xsyn9sw8p0klptrh6kf/cellar/livery`](https://onyx.testnets.gno.land/r/g15c02s5hhdny9uvr9za3xsyn9sw8p0klptrh6kf/cellar/livery) | 1457793 | `veEFZH5J7ikpBbU6XRzdAx7LTA09h5F9AGdG2eXiYb8=` |
| [`gno.land/r/g15c02s5hhdny9uvr9za3xsyn9sw8p0klptrh6kf/cellar/steward`](https://onyx.testnets.gno.land/r/g15c02s5hhdny9uvr9za3xsyn9sw8p0klptrh6kf/cellar/steward) | 1457804 | `TCg3EGbsAkjJC/Z5OPFtsgZnOG1xEuYeiqHLrd9x1GY=` |
| [`gno.land/r/g1zkzjmyveh7euq83h5zhnhj6mg0d7kr35nphzd2/corkscrew`](https://onyx.testnets.gno.land/r/g1zkzjmyveh7euq83h5zhnhj6mg0d7kr35nphzd2/corkscrew) | 1457979 | `4MnL0+Agkyy+nfPVEC3OPdUIwMOoYt2aFoJ0ONruvgo=` |

Solution realms deployed by the test players during the play-through (their code is the private reference solutions, so only the paths are listed):

- `gno.land/r/g1zkzjmyveh7euq83h5zhnhj6mg0d7kr35nphzd2/stairsol` (height 1457853)
- `gno.land/r/g1rh0vd3xzwjpcqehrf0tpjlqeq35079wf4zklar/stairsol` (height 1457868)
- `gno.land/r/g19cyxvfmzdnxlf4ul6328wqq4hy3ssqmqcgul0k/stairsol` (height 1457880)
- `gno.land/r/g19cyxvfmzdnxlf4ul6328wqq4hy3ssqmqcgul0k/racksol` (height 1457895)
- `gno.land/r/g1zkzjmyveh7euq83h5zhnhj6mg0d7kr35nphzd2/racksol` (height 1457908)
- `gno.land/r/g1zkzjmyveh7euq83h5zhnhj6mg0d7kr35nphzd2/vintagesol` (height 1457921)
- `gno.land/r/g1rh0vd3xzwjpcqehrf0tpjlqeq35079wf4zklar/tillsol` (height 1457934)
- `gno.land/r/g1zkzjmyveh7euq83h5zhnhj6mg0d7kr35nphzd2/tillsol` (height 1457949)
- `gno.land/r/g1zkzjmyveh7euq83h5zhnhj6mg0d7kr35nphzd2/liverysol` (height 1457962)

Play-through: 41 calls (8 direct `hall.Claim` calls and 9 `Solve` calls whose realms claim in the same transaction), 3 funding transfers. Result on the board: 17 claims across 9 challenges by 3 players.

## Fair play and solutions

The chain is public, so the solution realms players deploy are readable by anyone who goes looking. Cellar treats that the way other public-chain wargames do: the flag is the learning. The reference solutions are kept out of this repository; [`SOLUTIONS.sha256`](SOLUTIONS.sha256) commits to them so they can be revealed and checked at the end of a season.

## Roadmap

- **Mainnet.** Deploy the same packages to `gnoland-1` once mainnet opens package deployment to the public, with the hall unchanged.
- **Monthly seasons.** Each month: a new season with two or three new challenges (next: package vs realm state, ownership transfer races, `avl` pagination limits, sub-realm identities with `cur.Sub`), the previous podium decorated.
- **Community cellar.** Review flow for submitted challenges, author credit on the board, and a template repository.
- **Retention.** Every claim, handle, deploy and season is a transaction on the realms; the hall already exposes the counts needed to report unique players, monthly actives and calls.
- **Barkeep.** Optional gnomcp-backed mode for players who run their own agent.

## License

MIT
