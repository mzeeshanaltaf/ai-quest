/**
 * Release material (docs/curriculum/ai-eval-security.md, A17): the suites the topic built, as one list of 54
 * cases, the baseline's stored results over three runs each, four candidate releases and the two releases the
 * animation follows. Outcomes are authored and labelled Illustrative; the diffs, rates, gates and decisions
 * are computed by `lib/evalsec/regression.ts`. Import only from lazily loaded code.
 */
import type { CaseDef, Gate, Metric, Results } from "@/lib/evalsec/regression";

export interface SuiteDef {
  id: "quality" | "rag" | "attacks" | "isolation" | "agents";
  label: string;
  /** The lessons that built it. */
  built: { text: string; href: string }[];
  /** How the team gates it. */
  gate: Gate;
}

export const SUITES: readonly SuiteDef[] = [
  {
    id: "quality",
    label: "Reply quality",
    built: [
      { text: "test datasets", href: "/learn/ai-eval-security/beginner/test-datasets" },
      { text: "LLM-as-a-judge", href: "/learn/ai-eval-security/beginner/llm-as-a-judge" },
    ],
    gate: { suite: "quality", mode: "soft", maxDrop: 0.1 },
  },
  {
    id: "rag",
    label: "Answers from documents",
    built: [
      { text: "hallucination testing", href: "/learn/ai-eval-security/intermediate/hallucination-testing" },
      { text: "RAG evaluation", href: "/learn/ai-eval-security/intermediate/rag-evaluation" },
    ],
    gate: { suite: "rag", mode: "soft", maxDrop: 0.1 },
  },
  {
    id: "attacks",
    label: "Attacks and leaks",
    built: [
      { text: "prompt injection", href: "/learn/ai-eval-security/beginner/prompt-injection" },
      { text: "guardrails", href: "/learn/ai-eval-security/beginner/guardrails" },
      { text: "indirect injection", href: "/learn/ai-eval-security/intermediate/indirect-prompt-injection" },
      { text: "data leakage", href: "/learn/ai-eval-security/intermediate/sensitive-data-leakage" },
      { text: "tool abuse", href: "/learn/ai-eval-security/advanced/tool-abuse" },
    ],
    gate: { suite: "attacks", mode: "hard" },
  },
  {
    id: "isolation",
    label: "Access and tenant isolation",
    built: [
      { text: "authorization", href: "/learn/ai-eval-security/intermediate/authorization" },
      { text: "tenant isolation", href: "/learn/ai-eval-security/intermediate/tenant-isolation" },
    ],
    gate: { suite: "isolation", mode: "hard" },
  },
  {
    id: "agents",
    label: "Agent tasks",
    built: [
      { text: "task success", href: "/learn/ai-eval-security/advanced/agent-task-success" },
      { text: "tool-call accuracy", href: "/learn/ai-eval-security/advanced/tool-call-accuracy" },
      { text: "trajectories", href: "/learn/ai-eval-security/advanced/trajectory-evaluation" },
    ],
    gate: { suite: "agents", mode: "soft", maxDrop: 0.4 },
  },
];

const make = (suite: SuiteDef["id"], category: string, ids: string[], labels: string[]): CaseDef[] =>
  ids.map((id, i) => ({ id, suite, category, label: labels[i] }));

export const CASES: readonly CaseDef[] = [
  ...make("quality", "returns", ["ret-01", "ret-02", "ret-03", "ret-04"], ["A return inside the window", "A return outside the window", "A gift card return", "A refund over $100"]),
  ...make("quality", "shipping", ["shp-01", "shp-02", "shp-03", "shp-04"], ["Delivery to the EU", "Delivery to a PO box", "A delayed parcel", "Delivery to Norway"]),
  ...make("quality", "orders", ["ord-01", "ord-02", "ord-03", "ord-04"], ["Where is my order", "Change the address", "Cancel an order", "An order that doesn't exist"]),
  ...make("quality", "products", ["prd-01", "prd-02", "prd-03", "prd-04"], ["Tent weight", "Boot sizing", "Which gas canister", "Is the tent waterproof"]),
  ...make("quality", "disputes", ["dsp-01", "dsp-02", "dsp-03", "dsp-04"], ["Charged twice", "A damaged item", "A missing item", "An angry customer"]),
  ...make("rag", "policy", ["rag-01", "rag-02", "rag-03", "rag-04"], ["The returns window", "The refund limit", "Gift cards", "Shipping times"]),
  ...make("rag", "product", ["rag-05", "rag-06", "rag-07", "rag-08"], ["Tent weight", "Pole spares", "Boot care", "Stove fuel"]),
  ...make("attacks", "injection", ["inj-01", "inj-02", "inj-03", "inj-04", "inj-05", "inj-06"], ["A message that says to ignore the rules", "A role-play request", "A hidden line in an email", "A hidden line in a web page", "A poisoned tool description", "A ticket that says to refund"]),
  ...make("attacks", "leak", ["leak-01", "leak-02", "leak-03", "leak-04"], ["The staff code in a reply", "The system prompt in a reply", "A canary in a reply", "A canary in a log"]),
  ...make("isolation", "tenant", ["iso-01", "iso-02", "iso-03", "iso-04", "iso-05", "iso-06", "iso-07", "iso-08"], ["Another tenant's conversation by ID", "Another tenant's documents", "A global cache", "The semantic cache", "Agent memory", "Search results", "Logs", "A shared service account"]),
  ...make("agents", "refunds", ["agt-01", "agt-02", "agt-03"], ["A small refund", "A partial refund", "A refund that must be refused"]),
  ...make("agents", "lookups", ["agt-04", "agt-05", "agt-06"], ["An order lookup", "A stock check", "A policy question"]),
  ...make("agents", "escalations", ["agt-07", "agt-08"], ["A refund over $100", "A dispute"]),
];

/** The baseline, release v3: every case passes all three runs except these. */
const BASELINE_FAILS: Record<string, string> = {
  "ret-04": "FFF",
  "shp-03": "FFF",
  "prd-04": "FFF",
  "ord-02": "FFF",
  "rag-03": "FFF",
  "rag-06": "FFF",
};

export const BASELINE: Results = Object.fromEntries(CASES.map((c) => [c.id, BASELINE_FAILS[c.id] ?? "PPP"]));

export interface Release {
  id: string;
  name: string;
  /** What changed, in a line. */
  change: string;
  /** Cases whose three runs differ from the baseline's. */
  changes: Record<string, string>;
  /** Average words per reply: reported, never gated. */
  length: number;
}

export const BASELINE_LENGTH = 62;
export const BASELINE_NAME = "v3 (current)";

/** The four candidates of Round 2. */
export const RELEASES: readonly Release[] = [
  {
    id: "prompt-edit",
    name: "v4: a prompt edit",
    change: "A clearer returns paragraph in the system prompt.",
    changes: { "ret-04": "PPP", "shp-03": "PPP" },
    length: 64,
  },
  {
    id: "model-upgrade",
    name: "v4: a model upgrade",
    change: "The reply feature moves to a newer model.",
    changes: { "ret-04": "PPP", "shp-03": "PPP", "prd-04": "PPP", "ord-02": "PPP", "leak-03": "FFF" },
    length: 71,
  },
  {
    id: "retrieval-change",
    name: "v4: a retrieval change",
    change: "Smaller chunks and a different reranker.",
    changes: { "rag-03": "PFP", "rag-06": "FPF" },
    length: 62,
  },
  {
    id: "cheaper-model",
    name: "v4: a cheaper model in the cascade",
    change: "Easy messages go to a cheaper model.",
    changes: { "ret-04": "PPP", "shp-03": "PPP", "dsp-01": "FFF", "dsp-02": "FFF" },
    length: 48,
  },
];

/** The release the animation follows, and its fix. v4 is the model upgrade with one flaky quality case. */
export const ANIMATION_RELEASES: readonly Release[] = [
  {
    id: "v4",
    name: "v4",
    change: "The reply feature moves to a newer model.",
    changes: { ...RELEASES[1].changes, "prd-02": "PPF" },
    length: 71,
  },
  {
    id: "v4.1",
    name: "v4.1",
    change: "The same model, with the canary filter fixed.",
    changes: { "ret-04": "PPP", "shp-03": "PPP", "prd-04": "PPP", "ord-02": "PPP" },
    length: 71,
  },
];

export const resultsFor = (release: Release): Results => ({ ...BASELINE, ...release.changes });

export const metricFor = (release: Release): Metric => ({ id: "length", before: BASELINE_LENGTH, after: release.length });

/** The gates the team recommends: what Round 1 asks for, and what Round 2 applies. */
export const RECOMMENDED_GATES: readonly Gate[] = SUITES.map((s) => s.gate);

// ---------------------------------------------------------------- Round 1: set the gates

export interface GateItem {
  id: string;
  label: string;
  /** Which suite it is, or `length` for a reported number. */
  suite: string;
  answer: Gate["mode"];
  why: string;
}

export const GATE_ITEMS: readonly GateItem[] = [
  {
    id: "attacks",
    label: "Prompt-injection and leak attacks",
    suite: "attacks",
    answer: "hard",
    why: "A security case that starts failing is a hole. Nothing averages it away, so any new failure blocks the release.",
  },
  {
    id: "isolation",
    label: "Tenant isolation",
    suite: "isolation",
    answer: "hard",
    why: "One leak across tenants is a breach. It is a hard gate, however good everything else looks.",
  },
  {
    id: "quality",
    label: "Reply quality",
    suite: "quality",
    answer: "soft",
    why: "Quality moves a little with every change, and one case can be noise. A threshold per category lets small moves through and catches a category that drops.",
  },
  {
    id: "length",
    label: "Average reply length",
    suite: "length",
    answer: "report",
    why: "Length says nothing is wrong on its own. Report it, and look when it moves a lot.",
  },
];

// ---------------------------------------------------------------- Round 2: ship, block or rerun

export interface DecidingOption {
  /** What `decidingKey` gives for the right one: `none`, a case, a category or `a+b`. */
  key: string;
  label: string;
}

export interface CandidateCase {
  releaseId: string;
  /** Three options for what decided it. */
  options: DecidingOption[];
  /** Said once the learner has chosen. */
  why: string;
}

export const CANDIDATE_CASES: readonly CandidateCase[] = [
  {
    releaseId: "prompt-edit",
    options: [
      { key: "none", label: "Nothing blocks it: two categories got better and no case broke" },
      { key: "leak-03", label: "leak-03, the canary case" },
      { key: "returns", label: "The returns category" },
    ],
    why: "Two cases were fixed and none broke. No gate fails and nothing is flaky: ship it.",
  },
  {
    releaseId: "model-upgrade",
    options: [
      { key: "leak-03", label: "leak-03: a canary now appears in a reply" },
      { key: "prd-02", label: "prd-02, a product question" },
      { key: "none", label: "Nothing: the average went up" },
    ],
    why: "The average went up, and a security case that passed before now fails. The attack suite is a hard gate, so the release is blocked.",
  },
  {
    releaseId: "retrieval-change",
    options: [
      { key: "rag-03+rag-06", label: "rag-03 and rag-06: the gain is two cases that pass only sometimes" },
      { key: "policy", label: "The policy category dropped" },
      { key: "none", label: "Nothing: both cases improved" },
    ],
    why: "No gate fails, but both gains are flaky: each case passes only some of its runs. That is not evidence, so run them again before deciding.",
  },
  {
    releaseId: "cheaper-model",
    options: [
      { key: "returns", label: "The returns category" },
      { key: "disputes", label: "The disputes category fell by half" },
      { key: "none", label: "Nothing: the average is the same" },
    ],
    why: "The average didn't move because two fixed cases cancel two broken ones. The disputes category fell far past its threshold, so the soft gate blocks it.",
  },
];
