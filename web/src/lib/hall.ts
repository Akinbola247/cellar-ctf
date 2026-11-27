// Typed views of the hall's JSON API (Render paths under api/).
import { HALL_PATH } from "../config";
import { render } from "./rpc";

export type Difficulty = "Easy" | "Medium" | "Hard";

export interface Challenge {
  slug: string;
  title: string;
  difficulty: Difficulty;
  category: string;
  brief: string;
  path: string;
  official: boolean;
  status: "pending" | "listed" | "retired";
  solves: number;
  value: number;
  firstBloodBonus: number;
  firstBlood: string;
  enlistedAt: number;
}

export interface Standing {
  player: string;
  name: string;
  points: number;
  solves: number;
}

export interface Solve {
  player: string;
  name: string;
  slug: string;
  height: number;
  season: number;
  firstBlood: boolean;
  points: number;
}

export interface Season {
  number: number;
  name: string;
  openedAt: number;
  closedAt: number;
  claims: number;
  podium: string[];
}

export interface Profile {
  player: string;
  name: string;
  handle: string;
  points: number;
  seasonPoints: number;
  flags: number;
  solves: Solve[];
  badges: { id: string; uri: string }[];
}

async function api<T>(what: string): Promise<T> {
  const out = JSON.parse(await render(HALL_PATH, `api/${what}`));
  if (out && typeof out === "object" && "error" in out) throw new Error(out.error);
  return out as T;
}

const order: Record<Difficulty, number> = { Easy: 0, Medium: 1, Hard: 2 };

export const challenges = async () =>
  (await api<Challenge[]>("challenges")).sort((a, b) => order[a.difficulty] - order[b.difficulty] || a.enlistedAt - b.enlistedAt);
export const board = (season?: number) => api<Standing[]>(season ? `board-${season}` : "board");
export const feed = () => api<Solve[]>("feed");
export const seasons = () => api<Season[]>("seasons");
export const profile = (who: string) => api<Profile>(`player-${who}`);

export const shortAddr = (a: string) => (a.length > 14 ? `${a.slice(0, 8)}…${a.slice(-4)}` : a);
