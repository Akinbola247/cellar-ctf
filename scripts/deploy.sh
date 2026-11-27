#!/usr/bin/env bash
# Deploys the flag package, the hall and the eight challenges, in order.
# Usage: scripts/deploy.sh            (testnet, onyx-1)
#        CELLAR_RPC=127.0.0.1:26657 CELLAR_CHAIN_ID=dev scripts/deploy.sh
set -euo pipefail
. "$(dirname "$0")/env.sh"
. "$(dirname "$0")/lib.sh"

KEY=cellar-deployer
P="gno.land/p/$CELLAR_NS/cellar"
R="gno.land/r/$CELLAR_NS/cellar"
G="$CELLAR_ROOT/gno"

echo "Deploying to $CELLAR_CHAIN_ID via $CELLAR_RPC as $(addr $KEY)"
addpkg $KEY "$G/p/flag" "$P/flag"
addpkg $KEY "$G/r/hall" "$R/hall"
for slug in label cask flight stair rack vintage till livery steward; do
	addpkg $KEY "$G/r/$slug" "$R/$slug"
done
echo "Done. Log: $CELLAR_LOG"
