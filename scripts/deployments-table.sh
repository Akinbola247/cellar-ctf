#!/usr/bin/env bash
# Prints the markdown table of package deployments from the tx log.
set -euo pipefail
LOG="${1:-$(dirname "$0")/../deployments/onyx-1.log}"
echo "| Package | Height | Tx hash |"
echo "|---|---:|---|"
awk -F'\t' '$1 == "addpkg" && !seen[$2]++ { printf "| [`%s`](https://onyx.testnets.gno.land%s) | %s | `%s` |\n", $2, substr($2, 9), $3, $4 }' "$LOG"
