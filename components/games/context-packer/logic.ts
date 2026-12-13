/** The window: what is in it, what gets pushed out when it overflows, and the score. */
import type { Card, Scenario } from "./config";

export interface WindowState {
  /** Card IDs, in the order they were added. */
  cards: readonly string[];
  /** Tokens reserved for the reply. */
  reply: number;
  /** Cards the last change pushed out. */
  pushedOut: readonly string[];
  /** Anything was pushed out since the window was last emptied. */
  overflowed: boolean;
}

export const emptyWindow = (reply: number): WindowState => ({ cards: [], reply, pushedOut: [], overflowed: false });

const find = (scenario: Scenario, id: string) => scenario.cards.find((c) => c.id === id)!;

export const cardTokens = (card: Card, state: WindowState) => (card.kind === "reply" ? state.reply : card.tokens);

export const usedTokens = (scenario: Scenario, state: WindowState) =>
  state.cards.reduce((sum, id) => sum + cardTokens(find(scenario, id), state), 0);

/** The oldest content goes first: chat turns by age, then documents by when they were added. */
function oldest(scenario: Scenario, ids: readonly string[]): string | undefined {
  const cards = ids.map((id) => find(scenario, id));
  const turns = cards.filter((c) => c.kind === "history").sort((a, b) => a.turn! - b.turn!);
  return (turns[0] ?? cards.find((c) => c.kind === "doc"))?.id;
}

function truncate(scenario: Scenario, state: WindowState): WindowState {
  let cards = state.cards;
  const pushedOut: string[] = [];
  while (usedTokens(scenario, { ...state, cards }) > scenario.budget) {
    const victim = oldest(scenario, cards);
    if (!victim) break;
    cards = cards.filter((id) => id !== victim);
    pushedOut.push(victim);
  }
  return { ...state, cards, pushedOut, overflowed: state.overflowed || pushedOut.length > 0 };
}

export function addCard(scenario: Scenario, state: WindowState, id: string): WindowState {
  if (state.cards.includes(id)) return state;
  return truncate(scenario, { ...state, cards: [...state.cards, id] });
}

export const removeCard = (state: WindowState, id: string): WindowState => ({
  ...state,
  cards: state.cards.filter((c) => c !== id),
  pushedOut: [],
});

export const setReply = (scenario: Scenario, state: WindowState, reply: number): WindowState =>
  truncate(scenario, { ...state, reply });

export interface Verdict {
  required: boolean;
  noOverflow: boolean;
  relevant: boolean;
  score: number;
}

export function judge(scenario: Scenario, state: WindowState): Verdict {
  const has = (id: string) => state.cards.includes(id);
  const required = has("system") && has("question") && has("reply") && state.reply >= scenario.minReply;
  const noOverflow = !state.overflowed && usedTokens(scenario, state) <= scenario.budget;
  const irrelevant = scenario.cards.some((c) => c.kind === "doc" && !scenario.needed.includes(c.id) && has(c.id));
  const relevant = scenario.needed.every(has) && !irrelevant;
  return { required, noOverflow, relevant, score: [required, noOverflow, relevant].filter(Boolean).length };
}
