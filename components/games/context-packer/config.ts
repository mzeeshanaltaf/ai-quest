/** Three scenarios. Token counts are illustrative. */

export type CardKind = "system" | "question" | "reply" | "doc" | "history";

export interface Card {
  id: string;
  kind: CardKind;
  label: string;
  /** For the reply reserve the learner sets this. */
  tokens: number;
  /** A short relevance tag shown on the card. */
  tag: string;
  /** For history: lower is older. */
  turn?: number;
}

export interface Scenario {
  title: string;
  goal: string;
  budget: number;
  /** The reply reserve the goal asks for. */
  minReply: number;
  /** Documents and history turns the answer depends on. */
  needed: string[];
  cards: Card[];
  /** Said after checking. */
  lesson: string;
}

const system = (tokens: number): Card => ({ id: "system", kind: "system", label: "System prompt", tokens, tag: "Required" });
const question = (label: string, tokens: number): Card => ({ id: "question", kind: "question", label, tokens, tag: "Required" });
const reply: Card = { id: "reply", kind: "reply", label: "Room for the reply", tokens: 500, tag: "Required" };
const doc = (id: string, label: string, tokens: number, tag: string): Card => ({ id, kind: "doc", label, tokens, tag });
const history = (turn: number, label: string, tokens: number, tag: string): Card => ({
  id: `turn-${turn}`,
  kind: "history",
  label: `Chat turn ${turn}: ${label}`,
  tokens,
  tag,
  turn,
});

export const REPLY = { min: 250, max: 3000, step: 250 };

export const SCENARIOS: Scenario[] = [
  {
    title: "A refund question",
    goal: "Answer “Can I still get a refund after 40 days?” from the right document, with room for a reply of at least 1,000 tokens.",
    budget: 8000,
    minReply: 1000,
    needed: ["doc-refunds"],
    cards: [
      system(600),
      question("Question: a refund after 40 days?", 150),
      reply,
      doc("doc-refunds", "Doc A: Refund policy", 2400, "High relevance"),
      doc("doc-shipping", "Doc B: Shipping times", 3000, "Low relevance"),
      doc("doc-history", "Doc C: Company history", 3500, "Off topic"),
      history(1, "greetings", 900, "Not needed"),
      history(2, "asked about delivery", 1100, "Not needed"),
    ],
    lesson: "Only the refund policy helps. Extra documents cost tokens and bury the part that matters.",
  },
  {
    title: "“What plan did I say?”",
    goal: "Answer “What is the rate limit on the plan I mentioned?” with room for a reply of at least 1,000 tokens.",
    budget: 8000,
    minReply: 1000,
    needed: ["turn-1", "doc-limits"],
    cards: [
      system(600),
      question("Question: my plan's rate limit?", 200),
      reply,
      history(1, "“I'm on the Team plan”", 700, "Names the plan"),
      history(2, "small talk about billing", 2200, "Not needed"),
      history(3, "a long pasted error log", 3500, "Not needed"),
      doc("doc-limits", "Doc A: Rate limits by plan", 2600, "High relevance"),
      doc("doc-brand", "Doc B: Brand guidelines", 2000, "Off topic"),
    ],
    lesson: "The plan was named in the oldest turn, the first to be cut when the window fills. Real chat apps summarise or pin facts like this.",
  },
  {
    title: "Compare two price lists",
    goal: "Compare 2025 and 2026 pricing. The comparison is long, so leave at least 2,000 tokens for the reply.",
    budget: 8000,
    minReply: 2000,
    needed: ["doc-2025", "doc-2026"],
    cards: [
      system(500),
      question("Question: what changed in pricing?", 200),
      reply,
      doc("doc-2025", "Doc A: 2025 pricing", 2500, "High relevance"),
      doc("doc-blog", "Doc B: Marketing blog post", 3000, "Low relevance"),
      doc("doc-2026", "Doc C: 2026 pricing", 2300, "High relevance"),
      history(1, "a first draft request", 1200, "Not needed"),
      history(2, "feedback on tone", 900, "Not needed"),
    ],
    lesson: "Both price lists and a long reply fit, but only just. The reply counts towards the window too.",
  },
];

export const MAX_SCORE = SCENARIOS.length * 3;
