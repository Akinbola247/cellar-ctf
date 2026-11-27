import { useRef, useState } from "react";
import type { ChatCompletionMessageParam } from "@mlc-ai/web-llm";
import { Barkeep, MODELS, hasWebGPU } from "../lib/barkeep";
import * as rpc from "../lib/rpc";
import { Lantern } from "./Art";

interface Props {
  title: string;
  brief: string;
  path: string;
  draft: string;
  study?: [string, string, string];
}

/** BarkeepPanel offers the study ladder and, with WebGPU, an in-browser tutor. */
export function BarkeepPanel({ title, brief, path, draft, study }: Props) {
  const barkeep = useRef(new Barkeep());
  const [model, setModel] = useState(MODELS[0].id);
  const [progress, setProgress] = useState<{ text: string; fraction: number } | null>(null);
  const [ready, setReady] = useState(false);
  const [history, setHistory] = useState<ChatCompletionMessageParam[]>([]);
  const [question, setQuestion] = useState("");
  const [answer, setAnswer] = useState("");
  const [busy, setBusy] = useState(false);
  const [rung, setRung] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const source = useRef<string | null>(null);

  async function load() {
    setError(null);
    try {
      await barkeep.current.load(model, (text, fraction) => setProgress({ text, fraction }));
      setReady(true);
    } catch (e) {
      setError((e as Error).message);
    }
  }

  async function realmSource(): Promise<string> {
    if (source.current !== null) return source.current;
    const names = (await rpc.files(path)).filter((n) => n.endsWith(".gno") && !n.endsWith("_test.gno"));
    const bodies = await Promise.all(names.map(async (n) => `// file: ${n}\n${await rpc.file(path, n)}`));
    source.current = bodies.join("\n\n");
    return source.current;
  }

  async function ask(e: React.FormEvent) {
    e.preventDefault();
    if (!question.trim() || busy) return;
    setBusy(true);
    setAnswer("");
    try {
      const ctx = { title, brief, source: await realmSource(), draft };
      const reply = await barkeep.current.ask(ctx, history, question, setAnswer);
      setHistory([...history, { role: "user", content: question }, { role: "assistant", content: reply }]);
      setQuestion("");
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="panel ink barkeep">
      <h2>
        <svg viewBox="-16 0 32 90" width="18" height="40" aria-hidden className="barkeep-lantern">
          <Lantern />
        </svg>
        Barkeep
      </h2>
      <p className="small">
        A tutor that runs a small model inside your browser with WebGPU. Nothing is sent anywhere. It teaches the idea and
        keeps the answer to itself.
      </p>

      {study && (
        <div className="ladder">
          <h3>Study ladder</h3>
          <ol>
            {study.slice(0, rung).map((s) => (
              <li key={s}>{s}</li>
            ))}
          </ol>
          {rung < 3 && (
            <button className="btn-quiet" onClick={() => setRung(rung + 1)}>
              {rung === 0 ? "Where should I start reading?" : "Point me a little further"}
            </button>
          )}
        </div>
      )}

      {!hasWebGPU() && <p className="muted">This browser has no WebGPU, so the live tutor is unavailable here. The study ladder still works.</p>}
      {hasWebGPU() && !ready && (
        <div className="barkeep-load">
          <label>
            <span>model</span>
            <select value={model} onChange={(e) => setModel(e.target.value)}>
              {MODELS.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.label}
                </option>
              ))}
            </select>
          </label>
          <button className="btn-quiet" onClick={load} disabled={Boolean(progress)}>
            Wake the Barkeep (downloads once, then cached)
          </button>
          {progress && (
            <div className="progress" aria-live="polite">
              <div className="progress-bar" style={{ width: `${Math.round(progress.fraction * 100)}%` }} />
              <span>{progress.text}</span>
            </div>
          )}
        </div>
      )}
      {ready && (
        <form onSubmit={ask} className="barkeep-chat">
          {history.map((m, i) => (
            <p key={i} className={m.role === "user" ? "said-you" : "said-barkeep"}>
              {String(m.content)}
            </p>
          ))}
          {busy && <p className="said-barkeep">{answer || "…"}</p>}
          <textarea
            rows={2}
            value={question}
            placeholder="Ask about a concept, or paste the line that puzzles you"
            onChange={(e) => setQuestion(e.target.value)}
          />
          <button className="btn-quiet" disabled={busy}>
            Ask
          </button>
        </form>
      )}
      {error && <p className="error">{error}</p>}
    </section>
  );
}
