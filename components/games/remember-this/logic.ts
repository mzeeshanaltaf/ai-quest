/** Remember This: what to store, and which way of trimming a long chat keeps the facts it needs. */
import { CHAT_BUDGET, CHAT_PINS, CHAT_SUMMARY, FOLLOW_UPS, LONG_CHAT, SNIPPETS, type Keep } from "@/data/topics/ai-agents/chats";
import { survives, trim, type Strategy } from "@/lib/agents/memory";
import { countRight, type SortBin } from "../kit/sorting";

export { MAX_SCORE } from "./max";

export const BINS: SortBin<Keep>[] = [
  { id: "remember", label: "Remember", hint: "Long-term memory" },
  { id: "task", label: "This task only", hint: "Forget afterwards" },
  { id: "never", label: "Never store", hint: "Not at all" },
];

export const sortScore = (placed: Record<string, Keep>) => countRight(SNIPPETS, placed);

export const STRATEGIES: readonly { id: Strategy; label: string }[] = [
  { id: "drop-oldest", label: "Drop the oldest turns" },
  { id: "summarise", label: "Summarise the older turns" },
  { id: "pin", label: "Summarise, and pin key facts in state" },
];

export function tryStrategy(strategy: Strategy) {
  const context = trim({ turns: LONG_CHAT, budget: CHAT_BUDGET, summary: CHAT_SUMMARY, pinned: CHAT_PINS }, strategy);
  const questions = FOLLOW_UPS.map((q) => ({ ...q, kept: survives(context, q.value) }));
  return { context, questions, score: questions.filter((q) => q.kept).length };
}
