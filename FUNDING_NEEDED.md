# Funding needed (testnet only, free)

Cellar is deployed to the Gno.land testnet **Onyx** (chain id `onyx-1`,
RPC `https://rpc.onyx.testnets.gno.land:443`). The faucet is protected by
hCaptcha, so a human has to make the request. One request is enough: the
deployer key then funds the three player test accounts itself.

## The one required action

1. Open https://faucet.gno.land
2. Select **Onyx Faucet** (chain `onyx-1`).
3. Paste this address (the Cellar deployer key):

   ```
   g15c02s5hhdny9uvr9za3xsyn9sw8p0klptrh6kf
   ```

4. Choose **300 GNOT**, solve the captcha, submit.

That's all. Deployment, player funding and the play-through run from scripts
(`scripts/deploy.sh`, `scripts/playthrough.sh`).

## Optional (only if the deployer request is refused or rate limited)

Request 100 GNOT for each player account instead; the scripts use whatever
is there:

| Key | Address | Amount |
|---|---|---|
| player-ash | `g1zkzjmyveh7euq83h5zhnhj6mg0d7kr35nphzd2` | 100 GNOT |
| player-briar | `g19cyxvfmzdnxlf4ul6328wqq4hy3ssqmqcgul0k` | 100 GNOT |
| player-cask | `g1rh0vd3xzwjpcqehrf0tpjlqeq35079wf4zklar` | 100 GNOT |

## Check that it landed

```sh
gnokey query bank/balances/g15c02s5hhdny9uvr9za3xsyn9sw8p0klptrh6kf \
  -remote https://rpc.onyx.testnets.gno.land:443
```

## What it pays for

Rough budget measured on local gnodev: about 12 packages and realms to
deploy (storage deposits, around 0.3 to 3 GNOT each), gas for the
play-through, and the 0.1 GNOT bar tab in challenge 7. 300 GNOT leaves a
wide margin.

Keys live in `/Users/apple/Desktop/multihack/.secrets/gno/` (gitignored,
mode 700). No mnemonic or private key is ever committed or printed.
