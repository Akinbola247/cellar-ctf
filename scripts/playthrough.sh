#!/usr/bin/env bash
# Plays the cellar with the test accounts so the hall has real data.
# Uses the private reference solutions in solutions/ (never published).
# Usage: scripts/playthrough.sh [fund]   ("fund" first tops up the players)
set -euo pipefail
. "$(dirname "$0")/env.sh"
. "$(dirname "$0")/lib.sh"

R="gno.land/r/$CELLAR_NS/cellar"
HALL="$R/hall"
SOL="$CELLAR_ROOT/solutions/realms"
WORK="$(mktemp -d)"
trap 'rm -rf "$WORK"' EXIT

if [ "${1:-}" = "fund" ]; then
	for p in player-ash player-briar player-cask; do
		send cellar-deployer "$(addr $p)" "${PLAYER_FUNDS:-18000000ugnot}"
	done
fi

# solve <key> <slug>: break one challenge and claim it.
solve() {
	local key="$1" slug="$2" me
	me=$(addr "$key")
	echo "$key -> $slug"
	case "$slug" in
	label)
		call "$key" "$R/label" Chalk $'a long finish\n\n> **Sealed by the cellar master:** '"$me"
		call "$key" "$R/label" Inspect
		call "$key" "$HALL" Claim label
		;;
	corkscrew)
		local cork="gno.land/r/$(addr player-ash)/corkscrew"
		call "$key" "$cork" Shelve 10000
		call "$key" "$cork" Open
		call "$key" "$HALL" Claim corkscrew
		;;
	cask)
		call "$key" "$R/cask" Buy 16777216
		call "$key" "$HALL" Claim cask
		;;
	flight)
		for f in amarone,barolo,x chablis,dolcetto,x etna,fiano,x gavi,hermitage,x irouleguy,x; do
			call "$key" "$R/flight" Taste "$f"
		done
		call "$key" "$HALL" Claim flight
		;;
	*)
		local dir="$WORK/$key-$slug" pkg="gno.land/r/$me/${slug}sol"
		mkdir -p "$dir"
		for f in "$SOL/$slug"/*; do sed "s/__PLAYER__/$me/g" "$f" > "$dir/$(basename "$f")"; done
		addpkg "$key" "$dir" "$pkg"
		if [ "$slug" = till ]; then
			SEND=100000ugnot call "$key" "$pkg" Solve
		else
			call "$key" "$pkg" Solve
		fi
		;;
	esac
}

[ "${SKIP_HANDLES:-}" ] || call player-ash "$HALL" SetHandle ash
[ "${SKIP_HANDLES:-}" ] || call player-briar "$HALL" SetHandle briar
[ "${SKIP_HANDLES:-}" ] || call player-cask "$HALL" SetHandle cooper

if [ -n "${ONLY:-}" ]; then
	for pair in $ONLY; do solve "${pair%%:*}" "${pair##*:}"; done
	echo "Done. Log: $CELLAR_LOG"
	exit 0
fi

solve player-briar label
solve player-ash cask
solve player-ash label
solve player-cask label
solve player-briar flight
solve player-ash flight
solve player-ash stair
solve player-cask stair
solve player-briar stair
solve player-briar rack
solve player-ash rack
solve player-ash vintage
solve player-cask till
solve player-ash till
solve player-ash livery
solve player-briar cask

# A community challenge: ash authors it, the curator approves it, briar breaks it.
addpkg player-ash "$CELLAR_ROOT/gno/community/corkscrew" "gno.land/r/$(addr player-ash)/corkscrew"
call cellar-deployer "$HALL" Approve corkscrew
solve player-briar corkscrew
echo "Done. Log: $CELLAR_LOG"
