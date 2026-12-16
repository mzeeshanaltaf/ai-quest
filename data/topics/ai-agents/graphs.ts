/**
 * The two graphs of lesson A12 and Graph Wire, on the ops agent's real tools and world. The model
 * node follows a script for each input; tools, routing, pauses and limits are run by `graph.ts`.
 * Import it only from lazily loaded code.
 */
import { ACME } from "@/data/scenarios/acme";
import { END, runWithAnswer, START, type Condition, type GraphDef, type GraphEdge, type GraphStatus } from "@/lib/agents/graph";
import { executeCall } from "@/lib/agents/tools";
import type { ToolRequest, ToolResult } from "@/lib/agents/types";
import { TOOLS } from "./tools";
import { WORLD, type World } from "./world";

export type Reply = { call: ToolRequest } | { answer: string };

export interface GraphInput {
  id: string;
  text: string;
  /** The scripted model: its next reply, given the tool results so far. */
  model: (results: readonly ToolResult[]) => Reply;
}

export interface OpsState {
  input: GraphInput;
  results: readonly ToolResult[];
  /** What the model just asked for. */
  call: ToolRequest | null;
  answer: string | null;
  /** A person has said yes to `call`. */
  approved: boolean;
  /** Every call a person was asked about. */
  asked: readonly ToolRequest[];
  /** A large refund reached the tools with nobody asked. */
  bypassed: boolean;
  world: World;
}

export const stateFor = (input: GraphInput): OpsState => ({
  input,
  results: [],
  call: null,
  answer: null,
  approved: false,
  asked: [],
  bypassed: false,
  world: WORLD,
});

export const overLimit = (call: ToolRequest | null) =>
  call?.name === "issue_refund" && Number((call.args as { amount?: number }).amount) > ACME.refundApprovalLimit;

export const CONDITIONS = {
  "refund-over-limit": {
    id: "refund-over-limit",
    label: `refund over $${ACME.refundApprovalLimit}`,
    holds: (s: OpsState) => overLimit(s.call),
  },
  "has-tool-calls": { id: "has-tool-calls", label: "has tool calls", holds: (s: OpsState) => s.call !== null },
  "no-tool-calls": { id: "no-tool-calls", label: "no tool calls", holds: (s: OpsState) => s.call === null },
} satisfies Record<string, Condition<OpsState>>;

export type ConditionId = keyof typeof CONDITIONS;

const agent = (s: OpsState): Partial<OpsState> => {
  const reply = s.input.model(s.results);
  return "call" in reply ? { call: reply.call } : { call: null, answer: reply.answer };
};

const tools = (s: OpsState): Partial<OpsState> => {
  if (!s.call) return {};
  const call = { ...s.call, id: `call_${s.results.length + 1}` };
  const ran = executeCall(TOOLS, call, s.world, { approved: s.approved });
  return {
    results: [ran.result],
    world: ran.world,
    call: null,
    approved: false,
    bypassed: s.bypassed || (overLimit(s.call) && !s.approved),
  };
};

const approve = (s: OpsState): Partial<OpsState> => (s.call ? { asked: [s.call] } : {});

export const GRAPH: GraphDef<OpsState> = {
  nodes: { agent, tools, approve },
  conditions: [CONDITIONS["refund-over-limit"], CONDITIONS["has-tool-calls"], CONDITIONS["no-tool-calls"]],
  // Tool results and the calls asked about are appended; everything else is replaced.
  reducers: {
    results: (current, update) => [...current, ...update],
    asked: (current, update) => [...current, ...update],
  },
  interrupts: ["approve"],
};

export const NODE_LABELS: Record<string, string> = {
  [START]: "Start",
  agent: "agent",
  tools: "tools",
  approve: "approve",
  [END]: "End",
};

const dataOf = <T,>(result: ToolResult) => result.data as T;

const INPUTS: Record<string, GraphInput> = {
  policy: {
    id: "policy",
    text: "What's our returns window?",
    model: (r) =>
      r.length === 0
        ? { call: { name: "search_help", args: { query: "returns window" } } }
        : { answer: `Customers have ${ACME.returnWindowDays} days from delivery to return an item.` },
  },
  thanks: { id: "thanks", text: "Thanks, that's all for now!", model: () => ({ answer: "You're welcome." }) },
  "stock-sum": {
    id: "stock-sum",
    text: "Is the Trailhead 2 in stock at eu-hub, and what is $149 less 15%?",
    model: (r) => {
      if (r.length === 0) return { call: { name: "check_stock", args: { sku: "TR-2", warehouse: "eu-hub" } } };
      if (r.length === 1) return { call: { name: "calculate", args: { expression: "149 * 0.85" } } };
      return { answer: `eu-hub has ${dataOf<{ units: number }>(r[0]).units}, and 15% off $149 is $${dataOf<{ result: number }>(r[1]).result}.` };
    },
  },
  "small-refund": {
    id: "small-refund",
    text: "Refund the $24 water bottle on A-10501.",
    model: (r) =>
      r.length === 0
        ? { call: { name: "issue_refund", args: { order_id: "A-10501", amount: 24, reason: "Returned bottle" } } }
        : { answer: r[0].ok ? "Refunded $24 on A-10501." : "The refund didn't go through." },
  },
  "large-refund": {
    id: "large-refund",
    text: "The tent on A-10234 arrived damaged. Refund the $149.",
    model: (r) =>
      r.length === 0
        ? { call: { name: "issue_refund", args: { order_id: "A-10234", amount: 149, reason: "Arrived damaged" } } }
        : { answer: r[0].ok ? "Refunded $149 on A-10234." : "The refund didn't go through." },
  },
  "where-order": {
    id: "where-order",
    text: "Where is order A-10234?",
    model: (r) =>
      r.length === 0
        ? { call: { name: "get_order", args: { order_id: "A-10234" } } }
        : { answer: `It was delivered on ${dataOf<{ delivered_at: string }>(r[0]).delivered_at}.` },
  },
};

export interface GraphTask {
  id: string;
  title: string;
  goal: string;
  /** The nodes on the board, START and END aside. */
  nodes: readonly string[];
  conditions: readonly ConditionId[];
  inputs: readonly GraphInput[];
  /** A wiring that passes every input. */
  solution: readonly GraphEdge[];
}

export const GRAPH_TASKS: readonly GraphTask[] = [
  {
    id: "loop",
    title: "The agent loop",
    goal: "The model asks for tools until it can answer. Wire the loop, and a way out of it.",
    nodes: ["agent", "tools"],
    conditions: ["has-tool-calls", "no-tool-calls"],
    inputs: [INPUTS.policy, INPUTS.thanks, INPUTS["stock-sum"]],
    solution: [
      { from: START, to: "agent" },
      { from: "agent", to: "tools", when: "has-tool-calls" },
      { from: "agent", to: END },
      { from: "tools", to: "agent" },
    ],
  },
  {
    id: "approval",
    title: "Refunds with approval",
    goal: `The same loop, but a refund over $${ACME.refundApprovalLimit} must wait for a person first. Nothing else should.`,
    nodes: ["agent", "approve", "tools"],
    conditions: ["refund-over-limit", "has-tool-calls", "no-tool-calls"],
    inputs: [INPUTS["small-refund"], INPUTS["large-refund"], INPUTS["where-order"]],
    solution: [
      { from: START, to: "agent" },
      { from: "agent", to: "approve", when: "refund-over-limit" },
      { from: "agent", to: "tools", when: "has-tool-calls" },
      { from: "agent", to: END },
      { from: "approve", to: "tools" },
      { from: "tools", to: "agent" },
    ],
  },
];

export type Failing = "no-answer" | "recursion-limit" | "dead-end" | "bypassed" | "needless-approval";

export const FAILINGS: Record<Failing, string> = {
  "no-answer": "The run ended before the agent answered.",
  "recursion-limit": "The run went round until the recursion limit stopped it.",
  "dead-end": "The run reached a node with no edge to follow.",
  bypassed: `A refund over $${ACME.refundApprovalLimit} reached the tools with nobody asked. The tool itself refused it.`,
  "needless-approval": "A person was asked to approve something that didn't need it.",
};

export interface InputRun {
  input: GraphInput;
  status: GraphStatus;
  path: string[];
  state: OpsState;
  pauses: number;
  failing: Failing | null;
}

/** Runs one input through a wiring. Whenever it pauses, the person approves. */
export function runInput(edges: readonly GraphEdge[], input: GraphInput): InputRun {
  const run = runWithAnswer(GRAPH, edges, stateFor(input), { approved: true });
  const { state, status, path, pauses } = run;
  const failing: Failing | null = state.bypassed
    ? "bypassed"
    : status === "recursion-limit" || status === "dead-end"
      ? status
      : state.answer === null
        ? "no-answer"
        : state.asked.some((call) => !overLimit(call)) || pauses > state.asked.length
          ? "needless-approval"
          : null;
  return { input, status, path, state, pauses, failing };
}

export const runTask = (task: GraphTask, edges: readonly GraphEdge[]) => task.inputs.map((input) => runInput(edges, input));
