// Network configuration. Defaults to the Onyx testnet; a local gnodev can be
// targeted with ?rpc=http://127.0.0.1:26657&chain=dev&web=http://127.0.0.1:8888

const params = new URLSearchParams(window.location.search);

export const NAMESPACE = "g15c02s5hhdny9uvr9za3xsyn9sw8p0klptrh6kf";
export const CHAIN_ID = params.get("chain") ?? "onyx-1";
export const RPC_URL = params.get("rpc") ?? "https://rpc.onyx.testnets.gno.land:443";
export const GNOWEB_URL = params.get("web") ?? "https://onyx.testnets.gno.land";
export const GNOSCAN_URL = "https://gnoscan.io";
export const FAUCET_URL = "https://faucet.gno.land";
export const REPO_URL = "https://github.com/Akinbola247/cellar-ctf";

export const FLAG_PATH = `gno.land/p/${NAMESPACE}/cellar/flag`;
export const HALL_PATH = `gno.land/r/${NAMESPACE}/cellar/hall`;
export const realmPath = (slug: string) => `gno.land/r/${NAMESPACE}/cellar/${slug}`;

/** gnoweb URL for a package path, optionally with a render path or $source. */
export function gnowebLink(pkgPath: string, suffix = ""): string {
  return GNOWEB_URL + pkgPath.replace(/^gno\.land/, "") + suffix;
}

export function gnoscanTx(hash: string): string {
  return `${GNOSCAN_URL}/transactions/details?txhash=${encodeURIComponent(hash)}&chainId=${CHAIN_ID}`;
}

export function gnoscanAccount(addr: string): string {
  return `${GNOSCAN_URL}/accounts/${addr}?chainId=${CHAIN_ID}`;
}

export const isLocal = CHAIN_ID === "dev";
