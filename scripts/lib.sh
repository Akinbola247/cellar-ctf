# Helpers shared by deploy.sh and playthrough.sh. Source after env.sh.
# Keys are read from $CELLAR_KEYS; the keyring password from the file next
# to it. Nothing secret is ever echoed.

CELLAR_PASSWORD_FILE="${CELLAR_PASSWORD_FILE:-$CELLAR_KEYS/../password}"
CELLAR_LOG="${CELLAR_LOG:-$CELLAR_ROOT/deployments/${CELLAR_CHAIN_ID}.log}"
mkdir -p "$(dirname "$CELLAR_LOG")"

# addr <key>: print the address of a key.
addr() {
	gnokey list -home "$CELLAR_KEYS" | awk -v k="$1" '$2 == k { for (i = 1; i <= NF; i++) if ($i == "addr:") print $(i+1) }'
}

# record <kind> <target> <output>: append the tx hash and height to the log.
record() {
	local hash height
	hash=$(printf '%s\n' "$3" | awk '/TX HASH:/ { print $3 }')
	height=$(printf '%s\n' "$3" | awk '/HEIGHT:/ { print $2 }')
	printf '%s\t%s\t%s\t%s\n' "$1" "$2" "${height:-?}" "${hash:-?}" >> "$CELLAR_LOG"
	printf '  %-8s %-60s height=%s tx=%s\n' "$1" "$2" "${height:-?}" "${hash:-?}"
}

# run_tx <kind> <target> <gnokey args...>: sign with the keyring and log.
run_tx() {
	local kind="$1" target="$2" out
	shift 2
	if ! out=$(gnokey "$@" < "$CELLAR_PASSWORD_FILE" 2>&1); then
		printf '  FAILED %s %s\n%s\n' "$kind" "$target" "$(printf '%s\n' "$out" | grep -v -i 'password' | tail -5)" >&2
		return 1
	fi
	record "$kind" "$target" "$out"
}

common_flags() {
	printf '%s\n' -home "$CELLAR_KEYS" -insecure-password-stdin -chainid "$CELLAR_CHAIN_ID" -remote "$CELLAR_RPC"
}

# call <key> <pkgpath> <func> [args...]: MsgCall with optional SEND env.
call() {
	local key="$1" pkg="$2" fn="$3"
	shift 3
	local args=()
	for a in "$@"; do args+=(-args "$a"); done
	run_tx call "$pkg.$fn" maketx call -pkgpath "$pkg" -func "$fn" ${args[@]+"${args[@]}"} \
		${SEND:+-send "$SEND"} -gas-fee "${GAS_FEE:-1000000ugnot}" -gas-wanted "${GAS_WANTED:-50000000}" \
		-max-deposit "${MAX_DEPOSIT:-20000000ugnot}" $(common_flags) "$key"
}

# addpkg <key> <dir> <pkgpath>: MsgAddPackage, then wait until it is live.
addpkg() {
	local key="$1" dir="$2" pkg="$3"
	if is_live "$pkg"; then
		printf '  live     %s (skipped)\n' "$pkg"
		return 0
	fi
	local try
	for try in 1 2; do
		run_tx addpkg "$pkg" maketx addpkg -pkgdir "$dir" -pkgpath "$pkg" \
			-gas-fee "${GAS_FEE:-10000000ugnot}" -gas-wanted "${GAS_WANTED:-200000000}" \
			-max-deposit "${MAX_DEPOSIT:-100000000ugnot}" $(common_flags) "$key" && break
		[ "$try" = 2 ] && return 1
		sleep 5
	done
	wait_live "$pkg"
}

# is_live <pkgpath>: whether the chain serves the package.
is_live() {
	gnokey query vm/qfile -data "$1" -remote "$CELLAR_RPC" 2>/dev/null | grep -q '\.gno'
}

# wait_live <pkgpath>: the testnet enables new packages a few seconds after
# addpkg (inert policy, gpao approves). Poll for up to three minutes.
wait_live() {
	local i
	for i in $(seq 1 90); do
		is_live "$1" && return 0
		sleep 2
	done
	printf '  %s never went live; see https://gpas.latest.testnets.gno.land\n' "$1" >&2
	return 1
}

# send <key> <to> <amount>: bank transfer.
send() {
	run_tx send "$2" maketx send -to "$2" -send "$3" -gas-fee 100000ugnot -gas-wanted 200000 \
		$(common_flags) "$1"
}
