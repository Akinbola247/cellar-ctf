# Shared environment for Cellar scripts. Source it: `. scripts/env.sh`
CELLAR_ROOT="$(cd "$(dirname "${BASH_SOURCE[0]:-$0}")/.." && pwd)"
export CELLAR_ROOT
export PATH="$CELLAR_ROOT/../.tools/bin:$PATH"
export GNOHOME="$CELLAR_ROOT/.gnohome"
export GNOROOT="${GNOROOT:-$CELLAR_ROOT/../.tools/gno}"
export CELLAR_NS="g15c02s5hhdny9uvr9za3xsyn9sw8p0klptrh6kf"
export CELLAR_CHAIN_ID="${CELLAR_CHAIN_ID:-onyx-1}"
export CELLAR_RPC="${CELLAR_RPC:-https://rpc.onyx.testnets.gno.land:443}"
export CELLAR_KEYS="${CELLAR_KEYS:-$CELLAR_ROOT/../.secrets/gno/keyring}"
