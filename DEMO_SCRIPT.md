# Demo script (about 3 minutes)

Record at 1440x900. Have Adena installed with a funded Onyx account, and a
terminal ready. Times are targets, not limits.

## 0:00 Hook (15 s)

Open https://akinbola247.github.io/cellar-ctf/ (landing page).

> "Cellar is a capture-the-flag wargame for Gno. Every challenge is a live
> realm on the Onyx testnet with a flaw left in on purpose. Each flaw is one
> the Gno docs warn about. You break it, then claim the flag in the hall."

Scroll slowly past the racks, the standings and the feed of last pours.

## 0:15 The hall is a realm (20 s)

Open the hall on gnoweb:
https://onyx.testnets.gno.land/r/g15c02s5hhdny9uvr9za3xsyn9sw8p0klptrh6kf/cellar/hall

> "The scoreboard is itself a realm. Its Render is the whole game in
> markdown: challenges, standings, players, seasons, community challenges.
> The site reads the same realm through JSON pages it serves."

Click a player, then a challenge page.

## 0:35 A wallet challenge (45 s)

On the site, open **Challenges**, then **The Forged Label** (`/challenges/label`). Connect Adena.

> "The source viewer reads the realm straight from the chain."

Scroll to `Render` and `Inspect`. Show the **Call from your wallet** forms
and the "Same call with gnokey" disclosure. Do not show a solution on
camera. Show the flag panel ("Not captured yet") and open **Barkeep**: click
"Where should I start reading?" once.

> "Barkeep never gives the answer. It points at the concept, and with
> WebGPU it runs a small model entirely in the browser: no API key, nothing
> leaves the machine."

## 1:20 A realm challenge (40 s)

Open **Borrowed Livery**.

> "Some flaws can only be reached from code: a non-crossing call, a
> closure, an embedded type. So the page has an editor with a skeleton.
> Deploy it under your own address, call Solve, and the hall credits you,
> because on gno.land only you can deploy under your namespace."

Show the skeleton, the package path field and the two buttons. Show the
terminal equivalent.

## 2:00 Verified claims and badges (30 s)

Open **Leaderboard**, then a player profile (for example `ash`, `/players/g1zkzj…hzd2`). Then **Solves** for the live feed.

> "Claims are pull: the hall asks the challenge whether this player
> captured it, and never takes their word. Points decay as more people
> solve, first blood earns a bonus, and every solve mints a GRC721 badge."

Show the badges.

## 2:30 Anyone can add a challenge (25 s)

Open **Author**, then the hall's `:community` page on gnoweb.

> "The flag package is public. This Corkscrew challenge was written from a
> different account, imports the package, enlisted itself from init and
> was approved by the curator. It scores like the official ones."

## 2:55 Close (5 s)

> "Cellar: learn Gno by breaking it. Links in the description."
