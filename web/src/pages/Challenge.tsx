import { useEffect, useMemo, useState } from "react";
import { HALL_PATH, gnowebLink } from "../config";
import * as hall from "../lib/hall";
import * as rpc from "../lib/rpc";
import * as adena from "../lib/adena";
import { useTitle } from "../lib/router";
import { useAsync } from "../lib/useAsync";
import { useTx, useWallet } from "../lib/wallet";
import { companions, type CallSpec, type Companion } from "../content/challenges";
import { Grade, Rule } from "../components/Art";
import { CodeEditor } from "../components/Code";
import { Markdown } from "../components/Markdown";
import { Cli, TxStatus, gnokeyAddpkg, gnokeyCall } from "../components/Tx";
import { BarkeepPanel } from "../components/BarkeepPanel";

export function ChallengePage({ slug }: { slug: string }) {
  const list = useAsync(hall.challenges, [], 20000);
  const ch = list.data?.find((c) => c.slug === slug);
  const companion = companions[slug];
  const [draft, setDraft] = useState("");
  useTitle(ch?.title ?? "Challenge");

  if (list.error) return <p className="error">The hall did not answer: {list.error}</p>;
  if (!list.data) return <p className="muted">Fetching the challenge…</p>;
  if (!ch) return <p className="error">No challenge called “{slug}”.</p>;

  return (
    <article className="challenge">
      <header className="challenge-head">
        <img src={`${import.meta.env.BASE_URL}badges/${ch.official ? ch.slug : "community"}.svg`} alt="" className="challenge-art" />
        <div>
          <p className="eyebrow">{ch.category}</p>
          <h1>{ch.title}</h1>
          <p className="meta">
            <Grade level={ch.difficulty} /> <strong>{ch.value}</strong> points · {ch.solves} {ch.solves === 1 ? "solver" : "solvers"} · first blood +{ch.firstBloodBonus}
          </p>
          <p className="links">
            <a href={gnowebLink(ch.path)} target="_blank" rel="noreferrer">
              {ch.path}
            </a>{" "}
            · <a href={gnowebLink(HALL_PATH, `:c/${ch.slug}`)} target="_blank" rel="noreferrer">hall page</a>
          </p>
        </div>
      </header>
      <section className="panel parchment brief">
        <Markdown source={ch.brief} />
      </section>

      <div className="challenge-grid">
        <div className="col-main">
          <SourceViewer path={ch.path} />
          {companion?.template && (
            <Workbench slug={slug} companion={companion} onDraft={setDraft} />
          )}
        </div>
        <aside className="col-side">
          {companion && companion.calls.length > 0 && <CallPanel path={ch.path} calls={companion.calls} />}
          <ClaimPanel slug={slug} path={ch.path} />
          <BarkeepPanel title={ch.title} brief={ch.brief} path={ch.path} draft={draft} study={companion?.study} />
        </aside>
      </div>
    </article>
  );
}

function SourceViewer({ path }: { path: string }) {
  const names = useAsync(() => rpc.files(path), [path]);
  const sorted = useMemo(
    () => (names.data ?? []).filter((n) => n.endsWith(".gno") || n === "gnomod.toml").sort((a, b) => rank(a) - rank(b) || a.localeCompare(b)),
    [names.data],
  );
  const [open, setOpen] = useState<string | null>(null);
  const current = open ?? sorted[0] ?? null;
  const body = useAsync(() => (current ? rpc.file(path, current) : Promise.resolve("")), [path, current]);

  return (
    <section className="panel ink source">
      <h2>The realm, as deployed</h2>
      <p className="small">Read straight from the chain with vm/qfile. This is the code you are up against.</p>
      <div className="tabs" role="tablist">
        {sorted.map((n) => (
          <button key={n} role="tab" aria-selected={n === current} className={n === current ? "tab active" : "tab"} onClick={() => setOpen(n)}>
            {n}
          </button>
        ))}
      </div>
      <div className="code-frame tall">
        {body.data !== null && <CodeEditor value={body.data} readOnly label={`Source of ${current}`} />}
      </div>
    </section>
  );
}

const rank = (n: string) => (n.endsWith("_test.gno") || n.includes("filetest") ? 2 : n === "gnomod.toml" ? 3 : n === "challenge.gno" ? 1 : 0);

function CallPanel({ path, calls }: { path: string; calls: CallSpec[] }) {
  return (
    <section className="panel parchment">
      <h2>Call from your wallet</h2>
      {calls.map((c) => (
        <CallForm key={c.func} path={path} spec={c} />
      ))}
    </section>
  );
}

function CallForm({ path, spec }: { path: string; spec: CallSpec }) {
  const { address, connectWallet } = useWallet();
  const tx = useTx();
  const [args, setArgs] = useState<string[]>(spec.args.map(() => ""));
  const [send, setSend] = useState("");

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    const who = address ?? (await connectWallet());
    if (!who) return;
    await tx.run(spec.func, () => adena.call(who, path, spec.func, args, send));
  }

  return (
    <form className="call" onSubmit={submit}>
      <h3>
        <code>{spec.func}</code>
      </h3>
      {spec.args.map((a, i) => (
        <label key={a.name}>
          <span>{a.name}</span>
          {a.multiline ? (
            <textarea rows={3} value={args[i]} placeholder={a.placeholder} onChange={(e) => setArgs(args.map((v, j) => (j === i ? e.target.value : v)))} />
          ) : (
            <input value={args[i]} placeholder={a.placeholder} onChange={(e) => setArgs(args.map((v, j) => (j === i ? e.target.value : v)))} />
          )}
        </label>
      ))}
      <details>
        <summary>Attach coins</summary>
        <label>
          <span>send</span>
          <input value={send} placeholder="e.g. 100000ugnot" onChange={(e) => setSend(e.target.value)} />
        </label>
      </details>
      <button className="btn" disabled={tx.state.kind === "pending"}>
        Call {spec.func}
      </button>
      <TxStatus state={tx.state} />
      <details>
        <summary>Same call with gnokey</summary>
        <Cli command={gnokeyCall(path, spec.func, args, send)} />
      </details>
    </form>
  );
}

function Workbench({ slug, companion, onDraft }: { slug: string; companion: Companion; onDraft: (s: string) => void }) {
  const { address, connectWallet } = useWallet();
  const key = `cellar.draft.${slug}`;
  const [code, setCode] = useState(() => readDraft(key) ?? companion.template!);
  const [suffix] = useState(() => Math.random().toString(36).slice(2, 6));
  const pkgName = code.match(/^package\s+([a-z][a-z0-9_]*)/m)?.[1] ?? `${slug}sol`;
  const [name, setName] = useState(`${pkgName}${suffix}`);
  const deploy = useTx();
  const solve = useTx();
  const pkgPath = `gno.land/r/${address ?? "<your-address>"}/${name}`;

  useEffect(() => {
    onDraft(code);
    try {
      localStorage.setItem(key, code);
    } catch {
      /* drafts are a convenience */
    }
  }, [code, key, onDraft]);

  async function doDeploy() {
    const who = address ?? (await connectWallet());
    if (!who) return;
    const path = `gno.land/r/${who}/${name}`;
    // The chain requires the package clause to match the last path element,
    // and the realm name carries a suffix so each deploy gets a fresh path.
    const body = code.replace(/^package\s+[a-z][a-z0-9_]*/m, `package ${name}`);
    const files = [
      { name: `${name}.gno`, body },
      { name: "gnomod.toml", body: `module = "${path}"\ngno = "0.9"\n` },
    ];
    const res = await deploy.run("Deploy", () => adena.addPackage(who, path, name, files));
    if (res) await waitLive(path);
  }

  async function doSolve() {
    const who = address ?? (await connectWallet());
    if (!who) return;
    await solve.run("Solve", () => adena.call(who, `gno.land/r/${who}/${name}`, "Solve", [], companion.solveSend ?? ""));
  }

  return (
    <section className="panel ink workbench">
      <h2>Your realm</h2>
      <p className="small">
        {companion.mode === "realm"
          ? "This challenge needs code of your own on chain. Write a realm, deploy it under your address, then call its Solve."
          : "You can also play this one from code: write a realm, deploy it under your address, then call its Solve."}{" "}
        Deployed packages are permanent, so each deploy needs a fresh name.
      </p>
      <div className="code-frame">
        <CodeEditor value={code} onChange={setCode} label="Your solution realm" />
      </div>
      <div className="workbench-bar">
        <label>
          <span>package path</span>
          <span className="path">
            gno.land/r/{address ? hall.shortAddr(address) : "<you>"}/
            <input value={name} onChange={(e) => setName(e.target.value.replace(/[^a-z0-9_]/g, ""))} aria-label="realm name" />
          </span>
        </label>
        <button className="btn-quiet" onClick={() => setCode(companion.template!)}>
          Reset to skeleton
        </button>
      </div>
      <div className="actions">
        <button className="btn" onClick={doDeploy} disabled={deploy.state.kind === "pending"}>
          1. Deploy realm
        </button>
        <button className="btn" onClick={doSolve} disabled={solve.state.kind === "pending"}>
          2. Call Solve{companion.solveSend ? ` with ${companion.solveSend}` : ""}
        </button>
      </div>
      <TxStatus state={deploy.state} />
      <TxStatus state={solve.state} />
      <details>
        <summary>Same with gnokey</summary>
        <Cli command={gnokeyAddpkg(pkgPath, `./${name}`)} />
        <Cli command={gnokeyCall(pkgPath, "Solve", [], companion.solveSend ?? "")} />
      </details>
    </section>
  );
}

function readDraft(key: string): string | null {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
}

/** waitLive polls until the testnet enables a freshly added package. */
async function waitLive(path: string) {
  for (let i = 0; i < 45; i++) {
    if (await rpc.exists(path)) return;
    await new Promise((r) => setTimeout(r, 2000));
  }
}

function ClaimPanel({ slug, path }: { slug: string; path: string }) {
  const { address, connectWallet } = useWallet();
  const tx = useTx();
  const status = useAsync(async () => {
    if (!address) return null;
    const [captured, me] = await Promise.all([
      rpc.evaluate(path, `Challenge().Captured("${address}")`).then((o) => o.includes("true")),
      hall.profile(address).catch(() => null),
    ]);
    return { captured, claimed: Boolean(me?.solves.some((s) => s.slug === slug)) };
  }, [address, path, slug, tx.state.kind], 15000);

  async function claim() {
    const who = address ?? (await connectWallet());
    if (!who) return;
    await tx.run("Claim", () => adena.call(who, HALL_PATH, "Claim", [slug]));
    status.reload();
  }

  const s = status.data;
  return (
    <section className="panel parchment claim">
      <h2>The flag</h2>
      {!address && <p>Connect your wallet to see whether the cellar has a record of you.</p>}
      {s && (
        <p className={s.claimed ? "flag-state claimed" : s.captured ? "flag-state captured" : "flag-state"}>
          {s.claimed ? "Claimed. It is on the board." : s.captured ? "Captured. Claim it in the hall." : "Not captured yet."}
        </p>
      )}
      <button className="btn btn-blood" onClick={claim} disabled={tx.state.kind === "pending" || Boolean(s?.claimed)}>
        Claim in the hall
      </button>
      <TxStatus state={tx.state} />
      <Rule />
      <p className="small">
        The hall asks the challenge realm whether you captured it. It never takes your word for it. Solutions run from your
        own realm can call <code>hall.Claim</code> themselves.
      </p>
    </section>
  );
}
