// Barkeep: a hint companion that runs a small instruct model entirely in the
// browser with WebLLM (WebGPU). No API key, no server, nothing leaves the
// machine. When WebGPU is missing, the UI falls back to the authored study
// pointers in content/challenges.ts.
import type { ChatCompletionMessageParam, MLCEngineInterface } from "@mlc-ai/web-llm";

export const MODELS = [
  { id: "Qwen2.5-Coder-1.5B-Instruct-q4f16_1-MLC", label: "Qwen2.5 Coder 1.5B (about 1 GB)" },
  { id: "Llama-3.2-1B-Instruct-q4f16_1-MLC", label: "Llama 3.2 1B (about 0.9 GB)" },
  { id: "Qwen3-0.6B-q4f16_1-MLC", label: "Qwen3 0.6B (about 0.5 GB, fastest)" },
];

export const hasWebGPU = () => "gpu" in navigator;

const SYSTEM = `You are Barkeep, the tutor of Cellar, a capture-the-flag game that teaches the Gno smart-contract language.
You teach concepts; you never solve the puzzle for the player.
Rules you always follow:
- Never write the solution code, the exploit, the exact arguments or the exact sequence of calls.
- Never state the vulnerability outright. Ask one guiding question, or point to the Gno or Go concept worth studying.
- You may explain general Gno and Go semantics with small generic examples that are unrelated to this challenge.
- If the player's draft is close, say which part to look at again, not what to write.
- Keep answers under 120 words. Plain prose, no headings.`;

export interface BarkeepContext {
  title: string;
  brief: string;
  source: string;
  draft: string;
}

export class Barkeep {
  private engine?: MLCEngineInterface;

  async load(model: string, onProgress: (text: string, fraction: number) => void): Promise<void> {
    const webllm = await import("@mlc-ai/web-llm");
    this.engine = await webllm.CreateMLCEngine(model, {
      initProgressCallback: (p) => onProgress(p.text, p.progress),
    });
  }

  get ready(): boolean {
    return Boolean(this.engine);
  }

  async ask(ctx: BarkeepContext, history: ChatCompletionMessageParam[], question: string, onToken: (t: string) => void) {
    if (!this.engine) throw new Error("Barkeep is not loaded");
    const context = `Challenge: ${ctx.title}\n\nBrief: ${ctx.brief}\n\nChallenge source:\n${ctx.source.slice(0, 6000)}\n\nPlayer's draft:\n${ctx.draft.slice(0, 2500) || "(empty)"}`;
    const messages: ChatCompletionMessageParam[] = [
      { role: "system", content: SYSTEM },
      { role: "user", content: context },
      { role: "assistant", content: "Understood. I will guide without solving." },
      ...history.slice(-6),
      { role: "user", content: question },
    ];
    const stream = await this.engine.chat.completions.create({ messages, stream: true, temperature: 0.4, max_tokens: 220 });
    let out = "";
    for await (const chunk of stream) {
      const t = chunk.choices[0]?.delta?.content ?? "";
      out += t;
      onToken(withholdCode(out));
    }
    return withholdCode(out);
  }
}

/** withholdCode drops fenced code blocks: Barkeep explains, it does not hand over code. */
export function withholdCode(text: string): string {
  return text.replace(/```[\s\S]*?(```|$)/g, "[code withheld: Barkeep only gives directions]");
}
