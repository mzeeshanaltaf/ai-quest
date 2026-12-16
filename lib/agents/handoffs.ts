/**
 * A small multi-agent runner modelled on the OpenAI Agents SDK's ideas (lesson A13): agents with
 * tools and handoffs, one agent used as another's tool, input and output guardrails, and a turn
 * limit. The model's choices are simulated: a handoff goes to the description that best matches the
 * request (BM25), and everything else follows each agent's scripted policy.
 */
import { bm25Search, buildBm25 } from "../rag/bm25";
import { executeCall } from "./tools";
import type { ToolCall, ToolDef, ToolRequest, ToolResult } from "./types";

export const SIMPLIFIED_TEAM_LABEL = "Simplified: modelled on the Agents SDK's concepts, not the SDK itself.";
export const TRIAGE_LABEL = "Simulated triage model: it hands off to the description that shares the most telling words with the request.";

export interface Candidate {
  id: string;
  description: string;
}

/** The candidate whose description matches best, or `null` when none shares a word with the request. */
export function chooseHandoff(request: string, candidates: readonly Candidate[]): string | null {
  const index = buildBm25(candidates.map((c) => ({ ...c, text: c.description })));
  return bm25Search(index, request, { k: 1 })[0]?.item.id ?? null;
}

export type AgentAction =
  | { type: "tools"; calls: readonly ToolRequest[] }
  /** Use another agent as a tool: it works, returns its answer, and this agent carries on. */
  | { type: "ask-agent"; agent: string; input: string }
  | { type: "handoff"; agent: string }
  | { type: "answer"; text: string };

export interface Agent {
  id: string;
  name: string;
  /** What other agents read when deciding whether to hand over. */
  handoffDescription: string;
  /** IDs of the agents this one may hand off to. Without a policy, its model picks among them. */
  handoffs?: readonly string[];
  /** `results` are this agent's tool and sub-agent results so far. */
  policy?: (input: string, results: readonly ToolResult[]) => AgentAction;
}

export interface Guardrail {
  id: string;
  name: string;
  kind: "input" | "output";
  /**
   * An input guardrail that blocks runs before the first model call. One that doesn't runs beside it,
   * so that call still happens. (The SDK runs input guardrails in parallel unless told otherwise.)
   */
  blocking?: boolean;
  /** Why the text trips it, or `null`. */
  check: (text: string) => string | null;
}

export interface Team<W> {
  agents: Readonly<Record<string, Agent>>;
  start: string;
  guardrails?: readonly Guardrail[];
  tools: readonly ToolDef<W>[];
}

export type TeamEvent =
  | { type: "guardrail"; name: string; kind: Guardrail["kind"]; reason: string }
  | { type: "model"; agent: string; input: string }
  | { type: "handoff"; from: string; to: string }
  | { type: "tool"; agent: string; call: ToolCall; result: ToolResult }
  | { type: "agent-tool"; from: string; to: string; output: string }
  | { type: "output"; agent: string; text: string };

export type TeamStatus = "final-output" | "input-guardrail" | "output-guardrail" | "max-turns";

export interface TeamRun<W> {
  status: TeamStatus;
  events: TeamEvent[];
  /** The agent that held the conversation at the end. */
  agent: string;
  output: string | null;
  /** Model calls made, sub-agents' included. */
  turns: number;
  world: W;
}

export function runTeam<W>(team: Team<W>, input: string, world: W, { maxTurns = 8 }: { maxTurns?: number } = {}): TeamRun<W> {
  const events: TeamEvent[] = [];
  let turns = 0;
  let current = world;
  let calls = 0;
  const guardrails = team.guardrails ?? [];
  const tripped = (kind: Guardrail["kind"], text: string, blocking?: boolean) =>
    guardrails
      .filter((g) => g.kind === kind && (blocking === undefined || Boolean(g.blocking) === blocking))
      .map((g) => ({ g, reason: g.check(text) }))
      .find((r) => r.reason !== null);
  const trip = ({ g, reason }: { g: Guardrail; reason: string | null }) =>
    events.push({ type: "guardrail", name: g.name, kind: g.kind, reason: reason! });
  const end = (status: TeamStatus, agent: string, output: string | null = null): TeamRun<W> => ({
    status,
    events,
    agent,
    output,
    turns,
    world: current,
  });

  const blocked = tripped("input", input, true);
  if (blocked) {
    trip(blocked);
    return end("input-guardrail", team.start);
  }
  // A guardrail beside the run can only stop it once the first call is already on its way.
  const beside = tripped("input", input, false);

  type Turn = { status: TeamStatus; agent: string; output: string | null };

  /** One agent's loop, until it answers or hands the conversation on. */
  const work = (agentId: string, text: string): Turn => {
    const agent = team.agents[agentId];
    if (!agent) throw new Error(`No agent "${agentId}"`);
    const results: ToolResult[] = [];
    for (;;) {
      if (turns >= maxTurns) return { status: "max-turns", agent: agentId, output: null };
      turns++;
      events.push({ type: "model", agent: agentId, input: text });
      if (beside && turns === 1) {
        trip(beside);
        return { status: "input-guardrail", agent: agentId, output: null };
      }

      const picked = agent.policy
        ? null
        : chooseHandoff(
            text,
            (agent.handoffs ?? []).map((id) => ({ id, description: team.agents[id].handoffDescription })),
          );
      const action: AgentAction = agent.policy
        ? agent.policy(text, results)
        : picked
          ? { type: "handoff", agent: picked }
          : { type: "answer", text: "I'm not sure who should handle this." };

      if (action.type === "answer") return { status: "final-output", agent: agentId, output: action.text };
      if (action.type === "handoff") {
        events.push({ type: "handoff", from: agentId, to: action.agent });
        return work(action.agent, text);
      }
      if (action.type === "ask-agent") {
        const sub = work(action.agent, action.input);
        if (sub.status !== "final-output") return sub;
        events.push({ type: "agent-tool", from: agentId, to: action.agent, output: sub.output! });
        results.push({ callId: `call_${++calls}`, name: action.agent, ok: true, content: sub.output! });
        continue;
      }
      for (const request of action.calls) {
        const call = { ...request, id: `call_${++calls}` };
        const ran = executeCall(team.tools, call, current);
        current = ran.world;
        results.push(ran.result);
        events.push({ type: "tool", agent: agentId, call, result: ran.result });
      }
    }
  };

  const done = work(team.start, input);
  if (done.status !== "final-output") return end(done.status, done.agent);
  const bad = tripped("output", done.output!);
  if (bad) {
    trip(bad);
    return end("output-guardrail", done.agent);
  }
  events.push({ type: "output", agent: done.agent, text: done.output! });
  return end("final-output", done.agent, done.output);
}

/** Which agents' models were sent this exact text. */
export const agentsThatSaw = (run: TeamRun<unknown>, text: string) =>
  run.events.flatMap((e) => (e.type === "model" && e.input.includes(text) ? [e.agent] : []));
