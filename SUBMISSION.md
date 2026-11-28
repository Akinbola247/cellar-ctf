# DoraHacks submission: Cellar

Ready-to-paste fields for the Gnome Tavern Hackathon form. Fields marked
*(you)* are personal and left for the submitter.

## Project name

Cellar

## One-line description

A capture-the-flag wargame for Gno, played on-chain: eight live realms with deliberate flaws, a scoreboard realm that verifies captures, and an importable package so anyone can author new challenges.

## Short description

Cellar teaches Gno by letting you break it. Eight challenge realms on the Onyx testnet each hide a flaw that the Gno documentation warns about: crossing versus non-crossing functions, realm context versus storage context, readonly taint, interface sealing, the coin send envelope, panic and recover, integer width, and Render as an attack surface. Players break them from their wallet or from a realm they deploy, then claim the flag in the hall. The hall asks the challenge whether the player really captured it, scores the solve on a CTFd-style decaying curve with first-blood bonuses and seasons, and mints a GRC721 badge. The hall's Render is a complete gnoweb UI, and the web client adds Adena signing, an on-chain source viewer, an editor that deploys solution realms, and Barkeep, a hint tutor that runs a small model in the browser with WebLLM. The `flag` package is public: a second account has already authored, enlisted and had approved a community challenge.

## gnoweb URL of the realm

https://onyx.testnets.gno.land/r/g15c02s5hhdny9uvr9za3xsyn9sw8p0klptrh6kf/cellar/hall

## Realm / package path

- Realm: `gno.land/r/g15c02s5hhdny9uvr9za3xsyn9sw8p0klptrh6kf/cellar/hall`
- Package: `gno.land/p/g15c02s5hhdny9uvr9za3xsyn9sw8p0klptrh6kf/cellar/flag`

## Live deployment link

- Web client: https://akinbola247.github.io/cellar-ctf/
- Network: gno.land Onyx testnet, chain id `onyx-1`, RPC `https://rpc.onyx.testnets.gno.land:443`

## Public code repository

https://github.com/Akinbola247/cellar-ctf

## Demo video

*(you)* Upload `demo/cellar-walkthrough.mp4` (2:42, captioned, recorded automatically from the live site; also in the repository) to YouTube or similar and paste the link here. `DEMO_SCRIPT.md` has a narration script if you prefer to record your own with a wallet on screen.

## Track / category

Realm + dApp (education, games)

## Tech stack

Gno v1.8.0 (realms and a pure package), gno.land Onyx testnet, GRC721 (`gno.land/p/nt/grc721/v0`), Adena wallet, Vite + React + TypeScript, CodeMirror 6, WebLLM (WebGPU), GitHub Pages.

## Team

*(you)*

## Country / KYC / payout details

*(you)*
