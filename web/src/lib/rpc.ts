// Read-only access to the chain through Tendermint JSON-RPC abci queries.
import { RPC_URL } from "../config";

interface AbciResponse {
  ResponseBase: { Error: unknown; Data: string | null; Log: string };
}

function toBase64(s: string): string {
  return btoa(String.fromCharCode(...new TextEncoder().encode(s)));
}

function fromBase64(s: string): string {
  const bin = atob(s);
  const bytes = Uint8Array.from(bin, (c) => c.charCodeAt(0));
  return new TextDecoder().decode(bytes);
}

export class QueryError extends Error {}

/** abciQuery runs a vm query (qrender, qfile, qeval...) and returns its text. */
export async function abciQuery(path: string, data: string): Promise<string> {
  const res = await fetch(RPC_URL.replace(/:443$/, ""), {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ jsonrpc: "2.0", id: 1, method: "abci_query", params: { path, data: toBase64(data) } }),
  });
  if (!res.ok) throw new QueryError(`RPC answered ${res.status}`);
  const body = await res.json();
  if (body.error) throw new QueryError(body.error.data ?? body.error.message);
  const r: AbciResponse = body.result.response;
  if (r.ResponseBase.Error) throw new QueryError(r.ResponseBase.Log || "query failed");
  return r.ResponseBase.Data ? fromBase64(r.ResponseBase.Data) : "";
}

/** render returns Render(path) of a realm. */
export const render = (pkgPath: string, path = "") => abciQuery("vm/qrender", `${pkgPath}:${path}`);

/** files lists a package's file names. */
export async function files(pkgPath: string): Promise<string[]> {
  return (await abciQuery("vm/qfile", pkgPath)).split("\n").filter(Boolean);
}

/** file returns one file of a package. */
export const file = (pkgPath: string, name: string) => abciQuery("vm/qfile", `${pkgPath}/${name}`);

/** exists reports whether the chain serves a package. */
export async function exists(pkgPath: string): Promise<boolean> {
  try {
    return (await files(pkgPath)).length > 0;
  } catch {
    return false;
  }
}

/** evaluate runs a read-only expression in a realm: qeval "<pkg>.<expr>". */
export const evaluate = (pkgPath: string, expr: string) => abciQuery("vm/qeval", `${pkgPath}.${expr}`);

/** balance returns the ugnot balance of an address. */
export async function balance(addr: string): Promise<number> {
  const out = await abciQuery(`bank/balances/${addr}`, "");
  const m = out.match(/(\d+)ugnot/);
  return m ? Number(m[1]) : 0;
}

/** txHeight returns the block height of a transaction (base64 hash), waiting
 * a few blocks for it to be committed and indexed. */
export async function txHeight(hash: string): Promise<string> {
  for (let i = 0; i < 15; i++) {
    const res = await fetch(RPC_URL.replace(/:443$/, ""), {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ jsonrpc: "2.0", id: 1, method: "tx", params: { hash } }),
    });
    const body = await res.json();
    if (body.result?.height) return String(body.result.height);
    await new Promise((r) => setTimeout(r, 1000));
  }
  return "";
}
