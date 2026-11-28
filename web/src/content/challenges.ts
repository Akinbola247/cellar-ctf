// Client-side companion content for the official challenges: how to act on
// each one, a solution-realm skeleton for the ones that need a realm, and
// study pointers. The pointers name the Gno concept and the documentation
// that covers it; they never describe a solution.
import { HALL_PATH, NAMESPACE } from "../config";

export interface CallSpec {
  func: string;
  args: { name: string; placeholder: string; multiline?: boolean }[];
}

export interface Companion {
  /** "wallet": played with calls from your wallet. "realm": needs your own realm. */
  mode: "wallet" | "realm";
  calls: CallSpec[];
  /** Starting skeleton for the solution realm, for "realm" challenges. */
  template?: string;
  /** Whether calling Solve on your realm should attach coins. */
  solveSend?: string;
  /** Three study pointers, from general to specific concept. */
  study: [string, string, string];
}

const DOCS = "https://docs.gno.land/resources";

const skeleton = (slug: string, pkg: string, extraImports: string[] = []) => {
  const imports = [`"${HALL_PATH}"`, `"gno.land/r/${NAMESPACE}/cellar/${slug}"`, ...extraImports.map((i) => `"${i}"`)]
    .sort()
    .join("\n\t");
  return `// Package ${pkg} is my solution realm for "${slug}".
package ${pkg}

import (
\t${imports}
)

// Solve is the function you call after deploying this realm. Calls made
// from here are credited to the owner of this realm's namespace: you.
func Solve(cur realm) {
\t// your moves go here

\thall.Claim(cross(cur), "${slug}")
}
`;
};

export const companions: Record<string, Companion> = {
  label: {
    mode: "wallet",
    calls: [
      { func: "Chalk", args: [{ name: "text", placeholder: "A note for the register", multiline: true }] },
      { func: "Inspect", args: [] },
    ],
    template: skeleton("label", "labelsol"),
    study: [
      `Render and gnoweb: how a realm's Render output becomes a page (${DOCS}/realms).`,
      "Markdown is a document format: think about what it means for untrusted text to be part of a document.",
      `The sanitize package (gno.land/p/nt/markdown/sanitize/v0) and the Render section of the security guide (${DOCS}/gno-security-guide).`,
    ],
  },
  cask: {
    mode: "wallet",
    calls: [{ func: "Buy", args: [{ name: "casks", placeholder: "how many casks (int64)" }] }],
    study: [
      `Go compatibility: Gno integer types follow Go semantics (${DOCS}/go-gno-compatibility).`,
      "How a fixed-width signed integer behaves at the edges of its range.",
      "The math/overflow package in the standard library, and what it exists to prevent.",
    ],
  },
  flight: {
    mode: "wallet",
    calls: [
      { func: "Taste", args: [{ name: "flight", placeholder: "amarone,barolo,chablis" }] },
      { func: "Settle", args: [] },
    ],
    study: [
      "Go's defer, panic and recover, which Gno shares within a realm.",
      "When a transaction's state changes are kept, and when they are rolled back.",
      `Panic semantics across realm boundaries in the interrealm spec (${DOCS}/gno-interrealm-v2), section 9.`,
    ],
  },
  stair: {
    mode: "realm",
    calls: [{ func: "Descend", args: [] }],
    template: skeleton("stair", "stairsol"),
    study: [
      `Crossing and non-crossing functions (${DOCS}/gno-interrealm-v2), section 5.`,
      "Which functions MsgCall may invoke, and which functions another realm may invoke.",
      "Borrow rule #1 in section 4 of the interrealm spec: whose storage a realm-declared function writes to.",
    ],
  },
  rack: {
    mode: "realm",
    calls: [{ func: "Collect", args: [] }],
    template: skeleton("rack", "racksol"),
    study: [
      `Readonly taint: what a realm may and may not change in another realm's objects (${DOCS}/gno-security-guide), section 2.4.`,
      "The difference between assigning to a field and calling a method.",
      "Borrow rule #2 and anti-pattern 5.1a in the security guide.",
    ],
  },
  vintage: {
    mode: "realm",
    calls: [],
    template: skeleton("vintage", "vintagesol"),
    study: [
      "Go interfaces and method sets, including unexported methods.",
      "Struct embedding and method promotion in Go.",
      `Anti-pattern 5.4 in the security guide: trusting an interface value (${DOCS}/gno-security-guide).`,
    ],
  },
  till: {
    mode: "realm",
    calls: [{ func: "BuyRound", args: [] }],
    template: skeleton("till", "tillsol", ["chain/runtime/unsafe"]),
    solveSend: "100000ugnot",
    study: [
      `Native coins and the banker (${DOCS}/gno-stdlibs).`,
      "Where the coins attached to a MsgCall are credited, and what OriginSend reports.",
      `Verifying inbound payments in Effective Gno (${DOCS}/effective-gno) and anti-pattern 5.5 in the security guide.`,
    ],
  },
  livery: {
    mode: "realm",
    calls: [{ func: "Enter", args: [] }],
    template: skeleton("livery", "liverysol"),
    study: [
      `Realm-context versus realm-storage-context (${DOCS}/gno-interrealm-v2), section 2.`,
      "What unsafe.CurrentRealm reports, and when it changes.",
      "Borrow rule #3 and closures as capabilities, section 4.3 of the interrealm spec.",
    ],
  },
};
