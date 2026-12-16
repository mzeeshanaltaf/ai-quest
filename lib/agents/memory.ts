/**
 * Memory (lesson I7). Short-term: how a conversation that no longer fits is trimmed. Long-term: facts
 * stored per customer, scoped by the session in code, never by the model. Nothing here is a model:
 * the summaries are stored text, and whether a fact survived is read from the text that is left.
 */
import { estimateTokens } from "./tokens";

export interface Turn {
  id: string;
  who: "staff" | "agent" | "tool";
  text: string;
}

export type Strategy = "drop-oldest" | "summarise" | "pin";

export interface Conversation {
  turns: readonly Turn[];
  /** The most tokens the history may use. */
  budget: number;
  /** The stored summary of the older turns, as a model once wrote it. */
  summary: string;
  /** Key facts kept in structured state. */
  pinned: readonly string[];
}

export interface Trimmed {
  kept: Turn[];
  dropped: Turn[];
  /** The summary, when it replaced something. */
  summary: string | null;
  pinned: readonly string[];
  tokens: number;
  /** Everything the model would read. */
  text: string;
}

/** The newest turns that fit beside whatever else is sent. */
export function trim({ turns, budget, summary, pinned }: Conversation, strategy: Strategy): Trimmed {
  const pins = strategy === "pin" ? pinned : [];
  const note = strategy === "drop-oldest" ? "" : summary;
  let used = estimateTokens([note, ...pins].join("\n"));
  let start = turns.length;
  while (start > 0 && used + estimateTokens(turns[start - 1].text) <= budget) {
    used += estimateTokens(turns[start - 1].text);
    start--;
  }
  const kept = turns.slice(start);
  const summed = start > 0 && note ? note : null;
  return {
    kept,
    dropped: turns.slice(0, start),
    summary: summed,
    pinned: pins,
    tokens: used,
    text: [...pins, summed ?? "", ...kept.map((t) => t.text)].filter(Boolean).join("\n"),
  };
}

/** A fact survived if its words are still in what the model reads. */
export const survives = (context: Trimmed, value: string) => context.text.includes(value);

// Long-term memory.

export interface MemoryEntry {
  /** What the fact is about, such as `contact`: a newer one replaces the old. */
  key: string;
  text: string;
  /** The date it was saved, so a stale memory can be noticed. */
  saved: string;
}

export type MemoryStore = Readonly<Record<string, readonly MemoryEntry[]>>;

/** Who the conversation is with. It comes from the login, never from the model or the message. */
export interface Session {
  customerId: string;
}

/** Things that are never stored, whoever asks. */
export function sensitive(text: string): "card number" | "password" | null {
  if (/\b\d(?:[ -]?\d){12,18}\b/.test(text)) return "card number";
  if (/\b(password|passcode|pin)\b/i.test(text)) return "password";
  return null;
}

/** A proposed memory, checked by code before it is written. */
export function remember(
  store: MemoryStore,
  { customerId }: Session,
  entry: MemoryEntry,
): { ok: true; store: MemoryStore } | { ok: false; reason: string } {
  const found = sensitive(entry.text);
  if (found) return { ok: false, reason: `It holds a ${found}, which is never stored.` };
  const others = (store[customerId] ?? []).filter((e) => e.key !== entry.key);
  return { ok: true, store: { ...store, [customerId]: [...others, entry] } };
}

export const recall = (store: MemoryStore, { customerId }: Session): readonly MemoryEntry[] => store[customerId] ?? [];

/** People can have what is stored about them deleted. */
export const forget = (store: MemoryStore, { customerId }: Session, key: string): MemoryStore => ({
  ...store,
  [customerId]: (store[customerId] ?? []).filter((e) => e.key !== key),
});
