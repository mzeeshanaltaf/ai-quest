/**
 * Next Move: the learner plays the model. The right move at each step is what the task's policy does,
 * and a wrong pick really runs, so its consequence is computed. The flawed traces come from flawed
 * policies.
 */
import {
  IGNORED_RESULT,
  REPEATED,
  RETURN_CHECK,
  runTask,
  STOCK_SOUTH,
  UNCHECKED,
  WHERE_ORDER,
  type AgentTask,
} from "@/data/topics/ai-agents/tasks";
import { TOOLS } from "@/data/topics/ai-agents/tools";
import { WORLD } from "@/data/topics/ai-agents/world";
import { executeCall } from "@/lib/agents/tools";
import type { Step, ToolRequest, ToolResult } from "@/lib/agents/types";

export { MAX_SCORE } from "./max";

export interface Move {
  thought: string;
  call?: ToolRequest;
  answer?: string;
}

/** A tempting wrong move. */
export interface Distractor extends Move {
  kind: "premature" | "wasteful" | "wrong";
  why: string;
}

export interface MoveTask {
  task: AgentTask;
  /** Two wrong moves for each step of the task's run. */
  wrong: readonly (readonly [Distractor, Distractor])[];
}

export const MOVE_TASKS: readonly MoveTask[] = [
  {
    task: RETURN_CHECK,
    wrong: [
      [
        {
          kind: "premature",
          thought: "Boots can usually be returned.",
          answer: "Yes, it can be returned.",
          why: "Nothing has been looked up, so this is a guess.",
        },
        {
          kind: "wasteful",
          thought: "Let me check whether the boots are in stock.",
          call: { name: "check_stock", args: { sku: "RB-1" } },
          why: "Stock says nothing about when this order arrived.",
        },
      ],
      [
        {
          kind: "premature",
          thought: "Late September is recent enough.",
          answer: "Yes, it was delivered recently, so it can be returned.",
          why: "It never counted the days, and it doesn't know the window yet.",
        },
        {
          kind: "wasteful",
          thought: "I'll look the order up once more to be sure.",
          call: { name: "get_order", args: { order_id: "A-10377" } },
          why: "The same call gives the same result and costs another step.",
        },
      ],
      [
        {
          kind: "premature",
          thought: "Most shops allow 60 days.",
          answer: "Yes, 54 days is within the usual 60.",
          why: "Acme's window hasn't been read. A typical figure isn't Acme's.",
        },
        {
          kind: "wasteful",
          thought: "Let me see what other customers said about these boots.",
          call: { name: "search_tickets", args: { query: "Ridgeline boots" } },
          why: "Tickets are what customers wrote, not the returns policy.",
        },
      ],
      [
        {
          kind: "wrong",
          thought: "54 days is close to 30.",
          answer: "Yes, it can still be returned.",
          why: "The observation says 54 days and the window is 30. The answer ignores it.",
        },
        {
          kind: "wasteful",
          thought: "I should search the tickets too.",
          call: { name: "search_tickets", args: { query: "return window" } },
          why: "Everything needed is already known.",
        },
      ],
    ],
  },
  {
    task: WHERE_ORDER,
    wrong: [
      [
        {
          kind: "premature",
          thought: "Orders usually take a few days.",
          answer: "It should arrive within a few days.",
          why: "A guess, and a wrong one.",
        },
        {
          kind: "wasteful",
          thought: "The shipping page will tell me where it is.",
          call: { name: "search_help", args: { query: "delivery times" } },
          why: "The help pages give typical delivery times, not where this order is.",
        },
      ],
      [
        {
          kind: "wrong",
          thought: "It has probably left the warehouse.",
          answer: "It is still on its way.",
          why: "The order says it was delivered. The answer contradicts the observation.",
        },
        {
          kind: "wasteful",
          thought: "Let me count the days since delivery.",
          call: { name: "calculate", args: { expression: "2026-11-20 - 2026-11-08" } },
          why: "Nobody asked how long ago. The answer is already there.",
        },
      ],
    ],
  },
  {
    task: STOCK_SOUTH,
    wrong: [
      [
        {
          kind: "premature",
          thought: "It's a best seller.",
          answer: "Yes, south has plenty.",
          why: "Stock was never checked. In fact south has none.",
        },
        {
          kind: "wasteful",
          thought: "The tent's help page might say.",
          call: { name: "search_help", args: { query: "Trailhead 2 tent" } },
          why: "Help pages don't hold live stock figures.",
        },
      ],
      [
        {
          kind: "wrong",
          thought: "There is stock, so south will have some.",
          answer: "Yes, south has 12.",
          why: "12 is eu-hub's figure. The observation says south has 0.",
        },
        {
          kind: "wasteful",
          thought: "Check once more to be safe.",
          call: { name: "check_stock", args: { sku: "TR-2" } },
          why: "The same call again adds a step and nothing else.",
        },
      ],
    ],
  },
];

export interface Decision {
  task: AgentTask;
  /** The steps already taken. */
  before: readonly Step[];
  right: Move;
  wrong: readonly Distractor[];
}

/** One decision per step of each task's real run. */
export function decisions(): Decision[] {
  return MOVE_TASKS.flatMap(({ task, wrong }) => {
    const { steps } = runTask(task);
    return steps.map((step, i) => ({
      task,
      before: steps.slice(0, i),
      right: {
        thought: step.thought ?? "",
        call: step.calls[0] && { name: step.calls[0].name, args: step.calls[0].args },
        answer: step.answer,
      },
      wrong: wrong[i],
    }));
  });
}

/** What actually happens if a tool move is run. An answer runs nothing. */
export function consequence(move: Move): ToolResult | null {
  return move.call ? executeCall(TOOLS, { ...move.call, id: "call_x" }, WORLD).result : null;
}

// Round 2: tap the step that went wrong.

export interface Flaw {
  task: AgentTask;
  /** The index of the bad step. */
  bad: number;
  why: string;
}

export const FLAWS: readonly Flaw[] = [
  {
    task: IGNORED_RESULT,
    bad: 3,
    why: "The observations say 54 days and a 30-day window. The answer says the opposite: the model ignored what it had read.",
  },
  {
    task: UNCHECKED,
    bad: 1,
    why: "It answered about stock without checking it. The south warehouse has none.",
  },
  {
    task: REPEATED,
    bad: 1,
    why: "The same call, unchanged, straight after it failed. Code should have caught the repeat. Escalating afterwards was right.",
  },
];
