/**
 * The workflows of lesson I8: Pattern Picker's tasks and designs, and the five shapes the FlowShapes
 * animation runs. Durations and costs are made up. Import it only from lazily loaded code.
 */
import { parallel, sequence, step, type Flow, type FlowInput, type Shape, type TaskFeatures } from "@/lib/agents/workflow";

export const SHAPE_NAMES: Record<Shape, string> = {
  sequential: "Sequential",
  parallel: "Parallel",
  conditional: "Conditional branch",
  loop: "Loop",
  "event-driven": "Event-driven",
  "agent-loop": "Agent loop",
};

export interface ShapeTask {
  id: string;
  text: string;
  features: TaskFeatures;
  why: string;
}

export const SHAPE_TASKS: readonly ShapeTask[] = [
  {
    id: "translate",
    text: "Translate a reply, then check the tone of the translation.",
    features: { stepsKnown: true },
    why: "The second step reads the first one's output, so they run in a chain.",
  },
  {
    id: "stock",
    text: "Check Trailhead 2 stock in all three warehouses.",
    features: { stepsKnown: true, independent: true },
    why: "Three lookups that don't need each other: run them at the same time.",
  },
  {
    id: "claims",
    text: "Send damaged-item claims to the claims queue, and everything else to support.",
    features: { stepsKnown: true, branches: true },
    why: "One check decides which of two paths runs.",
  },
  {
    id: "style",
    text: "Rewrite a product description until it passes the style checker, at most 3 times.",
    features: { stepsKnown: true, repeatUntilCheck: true },
    why: "Repeat until a check passes, with a maximum so it can't go on for ever.",
  },
  {
    id: "label",
    text: "When a return label is scanned, update the order and email the customer.",
    features: { stepsKnown: true, startsOnEvent: true },
    why: "Nobody asks for this. Something happening starts it.",
  },
  {
    id: "complaint",
    text: "Investigate an unusual complaint, where nobody knows the steps in advance.",
    features: { stepsKnown: false },
    why: "Only here does the model have to decide what to do next.",
  },
];

export interface Design {
  id: string;
  label: string;
  flow: Flow;
}

export interface DesignQuestion {
  id: string;
  prompt: string;
  steps: readonly string[];
  designs: readonly Design[];
}

function question(
  id: string,
  prompt: string,
  [first, second, third]: [[string, number, number], [string, number, number], [string, number, number]],
  designs: (a: Flow, b: Flow, c: Flow) => [id: string, label: string, flow: Flow][],
): DesignQuestion {
  const a = step("a", first[0], first[1], first[2]);
  const b = step("b", second[0], second[1], second[2]);
  const c = step("c", third[0], third[1], third[2], ["a"]);
  return {
    id,
    prompt,
    steps: [`1. ${first[0]} (${first[1]} s)`, `2. ${second[0]} (${second[1]} s)`, `3. ${third[0]} (${third[1]} s), which needs step 1's result`],
    designs: designs(a, b, c).map(([designId, label, flow]) => ({ id: designId, label, flow })),
  };
}

export const DESIGN_QUESTIONS: readonly DesignQuestion[] = [
  question(
    "damage-claim",
    "A damage claim needs three checks. Pick the fastest design that works.",
    [
      ["Look up the order", 2, 2],
      ["Check the photos", 4, 5],
      ["Check the return window", 3, 1],
    ],
    (a, b, c) => [
      ["chain", "1, then 2, then 3", sequence(a, b, c)],
      ["all", "1, 2 and 3 all at once", parallel(a, b, c)],
      ["branch", "1 then 3, with 2 alongside", parallel(sequence(a, c), b)],
    ],
  ),
  question(
    "restock",
    "A restock request needs three checks. Pick the fastest design that works.",
    [
      ["Find the supplier", 2, 1],
      ["Forecast demand", 6, 8],
      ["Get the supplier's price", 3, 2],
    ],
    (a, b, c) => [
      ["wait", "1 and 2 at once, then 3", sequence(parallel(a, b), c)],
      ["branch", "1 then 3, with 2 alongside", parallel(sequence(a, c), b)],
      ["all", "1, 2 and 3 all at once", parallel(a, b, c)],
    ],
  ),
];

export interface ShapeDemo {
  shape: Shape;
  title: string;
  note: string;
  flow: Flow;
  input?: FlowInput;
}

export const SHAPE_DEMOS: readonly ShapeDemo[] = [
  {
    shape: "sequential",
    title: "Sequential",
    note: "Each step uses the last one's output.",
    flow: sequence(step("t", "Translate", 2, 2), step("c", "Check tone", 2, 1)),
  },
  {
    shape: "parallel",
    title: "Parallel",
    note: "Time: the slowest branch. Cost: all of them added up.",
    flow: parallel(step("n", "north", 2, 1), step("s", "south", 3, 1), step("e", "eu-hub", 4, 1)),
  },
  {
    shape: "conditional",
    title: "Conditional",
    note: "A result picks the path.",
    flow: { kind: "branch", on: "damaged", then: step("q", "Claims queue", 1, 1), otherwise: step("u", "Support", 1, 1) },
    input: { flags: { damaged: true } },
  },
  {
    shape: "loop",
    title: "Loop",
    note: "Repeat until a check passes, up to a maximum.",
    flow: { kind: "loop", flow: step("r", "Rewrite and check", 3, 2), check: "style", max: 3 },
    input: { passesOn: { style: 2 } },
  },
  {
    shape: "event-driven",
    title: "Event-driven",
    note: "Something happening starts it.",
    flow: { kind: "trigger", event: "label-scanned", flow: sequence(step("o", "Update order", 1, 0), step("m", "Email customer", 2, 1)) },
    input: { events: ["label-scanned"] },
  },
];
