// Signing through the Adena browser wallet (window.adena).
import { CHAIN_ID, RPC_URL } from "../config";
import { txHeight } from "./rpc";

interface AdenaResponse<T = unknown> {
  status: "success" | "failure";
  code: number;
  type: string;
  message: string;
  data: T;
}

interface Adena {
  AddEstablish(name: string): Promise<AdenaResponse>;
  GetAccount(): Promise<AdenaResponse<{ address: string; chainId: string; coins: string }>>;
  SwitchNetwork(chainId: string): Promise<AdenaResponse>;
  AddNetwork(net: { chainId: string; chainName: string; rpcUrl: string }): Promise<AdenaResponse>;
  DoContract(tx: { messages: Msg[]; gasFee: number; gasWanted: number; memo?: string }): Promise<
    AdenaResponse<{ hash: string; height: string }>
  >;
}

type Msg = { type: string; value: Record<string, unknown> };

declare global {
  interface Window {
    adena?: Adena;
  }
}

export class WalletError extends Error {}

function wallet(): Adena {
  if (!window.adena) throw new WalletError("Adena is not installed. Get it at adena.app, then reload.");
  return window.adena;
}

export const hasAdena = () => Boolean(window.adena);

/** connect asks Adena for the account and moves it to the Cellar network. */
export async function connect(): Promise<string> {
  const a = wallet();
  await a.AddEstablish("Cellar");
  let acc = await a.GetAccount();
  if (acc.status !== "success") throw new WalletError(acc.message);
  if (acc.data.chainId !== CHAIN_ID) {
    const sw = await a.SwitchNetwork(CHAIN_ID);
    if (sw.status !== "success") {
      await a.AddNetwork({ chainId: CHAIN_ID, chainName: CHAIN_ID === "onyx-1" ? "Gno Onyx testnet" : CHAIN_ID, rpcUrl: RPC_URL });
      await a.SwitchNetwork(CHAIN_ID);
    }
    acc = await a.GetAccount();
  }
  return acc.data.address;
}

export interface TxResult {
  hash: string;
  height: string;
}

async function submit(messages: Msg[], gasWanted: number): Promise<TxResult> {
  const res = await wallet().DoContract({ messages, gasWanted, gasFee: Math.ceil(gasWanted / 1000) });
  if (res.status !== "success") throw new WalletError(res.message || res.type);
  // Adena answers with a hex hash and no height; the chain's tools use base64.
  const hash = /^[0-9a-f]{64}$/i.test(res.data.hash) ? hexToBase64(res.data.hash) : res.data.hash;
  const height = res.data.height || (await txHeight(hash).catch(() => ""));
  return { hash, height };
}

function hexToBase64(hex: string): string {
  return btoa(String.fromCharCode(...(hex.match(/../g) ?? []).map((b) => parseInt(b, 16))));
}

/** call sends a MsgCall to a crossing function. */
export function call(caller: string, pkgPath: string, func: string, args: string[], send = ""): Promise<TxResult> {
  return submit(
    [{ type: "/vm.m_call", value: { caller, send, max_deposit: "", pkg_path: pkgPath, func, args } }],
    50_000_000,
  );
}

export interface SourceFile {
  name: string;
  body: string;
}

/** addPackage deploys a package (MsgAddPackage). */
export function addPackage(creator: string, pkgPath: string, name: string, files: SourceFile[]): Promise<TxResult> {
  // The chain rejects a package whose files are not sorted by name.
  files = [...files].sort((a, b) => (a.name < b.name ? -1 : a.name > b.name ? 1 : 0));
  return submit(
    [{ type: "/vm.m_addpkg", value: { creator, send: "", max_deposit: "", package: { name, path: pkgPath, files } } }],
    100_000_000,
  );
}
