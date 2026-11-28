// Transaction status and the equivalent gnokey command, so every action in
// the browser can also be done from a terminal.
import { useState } from "react";
import { CHAIN_ID, RPC_URL, gnoscanTx } from "../config";
import type { TxState } from "../lib/wallet";

export function TxStatus({ state }: { state: TxState }) {
  if (state.kind === "idle") return null;
  if (state.kind === "pending")
    return (
      <p className="tx tx-pending" role="status">
        <span className="spinner" aria-hidden /> {state.label}: waiting for Adena and the next block
      </p>
    );
  if (state.kind === "failed")
    return (
      <p className="tx tx-failed" role="alert">
        <strong>{state.label} failed.</strong> {state.message}
      </p>
    );
  return (
    <p className="tx tx-done" role="status">
      <strong>{state.label}</strong> landed{state.result.height ? ` at block ${state.result.height}` : ""}.{" "}
      <a href={gnoscanTx(state.result.hash)} target="_blank" rel="noreferrer">
        View on GnoScan
      </a>
    </p>
  );
}

const quote = (s: string) => `'${s.replace(/'/g, `'\\''`)}'`;

export function gnokeyCall(pkgPath: string, func: string, args: string[], send = ""): string {
  const a = args.map((x) => ` \\\n  -args ${quote(x)}`).join("");
  const s = send ? ` \\\n  -send ${send}` : "";
  return `gnokey maketx call -pkgpath ${pkgPath} -func ${func}${a}${s} \\
  -gas-fee 40000ugnot -gas-wanted 30000000 \\
  -chainid ${CHAIN_ID} -remote ${RPC_URL} YOUR_KEY`;
}

export function gnokeyAddpkg(pkgPath: string, dir: string): string {
  return `gnokey maketx addpkg -pkgpath ${pkgPath} -pkgdir ${dir} \\
  -gas-fee 200000ugnot -gas-wanted 150000000 \\
  -chainid ${CHAIN_ID} -remote ${RPC_URL} YOUR_KEY`;
}

/** Cli shows a copyable terminal command. */
export function Cli({ command }: { command: string }) {
  const [copied, setCopied] = useState(false);
  return (
    <div className="cli">
      <pre>{command}</pre>
      <button
        type="button"
        className="btn-quiet"
        onClick={() => {
          navigator.clipboard.writeText(command).then(() => {
            setCopied(true);
            setTimeout(() => setCopied(false), 1500);
          });
        }}
      >
        {copied ? "Copied" : "Copy"}
      </button>
    </div>
  );
}
