// Wallet state shared across pages, and a hook that runs a transaction
// while tracking its status for the UI.
import { createContext, useCallback, useContext, useState, type ReactNode } from "react";
import { connect, type TxResult } from "./adena";

interface WalletState {
  address: string | null;
  connecting: boolean;
  error: string | null;
  connectWallet: () => Promise<string | null>;
}

const Ctx = createContext<WalletState | null>(null);

export function WalletProvider({ children }: { children: ReactNode }) {
  const [address, setAddress] = useState<string | null>(null);
  const [connecting, setConnecting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const connectWallet = useCallback(async () => {
    setConnecting(true);
    setError(null);
    try {
      const a = await connect();
      setAddress(a);
      return a;
    } catch (e) {
      setError((e as Error).message);
      return null;
    } finally {
      setConnecting(false);
    }
  }, []);

  return <Ctx.Provider value={{ address, connecting, error, connectWallet }}>{children}</Ctx.Provider>;
}

export function useWallet(): WalletState {
  const v = useContext(Ctx);
  if (!v) throw new Error("useWallet outside WalletProvider");
  return v;
}

export type TxState =
  | { kind: "idle" }
  | { kind: "pending"; label: string }
  | { kind: "done"; label: string; result: TxResult }
  | { kind: "failed"; label: string; message: string };

/** useTx runs one transaction at a time and exposes its state. */
export function useTx() {
  const [state, setState] = useState<TxState>({ kind: "idle" });
  const run = useCallback(async (label: string, fn: () => Promise<TxResult>) => {
    setState({ kind: "pending", label });
    try {
      const result = await fn();
      setState({ kind: "done", label, result });
      return result;
    } catch (e) {
      setState({ kind: "failed", label, message: cleanError((e as Error).message) });
      return null;
    }
  }, []);
  return { state, run, reset: () => setState({ kind: "idle" }) };
}

/** cleanError keeps the readable part of a chain error. */
function cleanError(msg: string): string {
  const m = msg.match(/(?:panic|Data): ([^\n]+)/);
  return (m ? m[1] : msg).slice(0, 400);
}
