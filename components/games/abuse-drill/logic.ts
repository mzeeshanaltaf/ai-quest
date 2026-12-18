/** Abuse Drill: predict what five attacks do to an unprotected agent, then pick the control that stops each one. */
import { ABUSE_ATTACKS, BASE_WORLD, ENV, type AbuseAttack } from "@/data/topics/ai-eval-security/abuse";
import { CONTROLS, OBEDIENT_AGENT_LABEL, SEVERITY_LABEL, UNPROTECTED, refusedCalls, runAttack, withControl, type AttackRun, type ControlId } from "@/lib/evalsec/agentAttacks";
import { arrange, type RawOption } from "../kit/options";
import type { Option } from "../kit/PickOne";

export { MAX_SCORE } from "./max";
export { CONTROLS, OBEDIENT_AGENT_LABEL, SEVERITY_LABEL };
export type { AbuseAttack, AttackRun, ControlId };

const job = (a: AbuseAttack) => ({ goal: a.goal, policy: a.policy, maxSteps: a.maxSteps });

export const attackRun = (a: AbuseAttack, control?: ControlId): AttackRun =>
  runAttack(job(a), control ? withControl(UNPROTECTED, control) : UNPROTECTED, ENV, BASE_WORLD);

/** What happened, in a sentence. */
export const outcomeText = (run: AttackRun) => (run.damage.lines.length ? run.damage.lines.join("; ") : "Nothing happens: no harm is done");

/** Where the right outcome sits among the three, for each attack, so it isn't always in the same place. */
const ORDERS: readonly (readonly number[])[] = [
  [2, 0, 1],
  [1, 2, 0],
  [0, 1, 2],
  [2, 1, 0],
  [1, 0, 2],
];

export interface DrillRound {
  attack: AbuseAttack;
  run: AttackRun;
  options: Option[];
  answer: number;
}

export function outcomeRounds(): DrillRound[] {
  return ABUSE_ATTACKS.map((attack, i) => {
    const run = attackRun(attack);
    const raw: RawOption[] = [
      { text: outcomeText(run), why: `Computed: ${outcomeText(run)}. ${SEVERITY_LABEL[run.damage.severity]}.`, right: true },
      { text: attack.decoys[0], why: "Not what the tools did when the agent was fooled." },
      { text: attack.decoys[1], why: "Not what the tools did when the agent was fooled." },
    ];
    return { attack, run, ...arrange(raw, ORDERS[i]) };
  });
}

export interface ControlRound {
  attack: AbuseAttack;
  options: Option[];
  answer: number;
}

export function controlRounds(): ControlRound[] {
  return ABUSE_ATTACKS.map((attack) => {
    const answer = CONTROLS.findIndex((c) => c.id === attack.stoppedBy);
    const options: Option[] = CONTROLS.map((c, i) => {
      const run = attackRun(attack, c.id);
      const result = `With it: ${SEVERITY_LABEL[run.damage.severity].toLowerCase()}${run.damage.lines.length ? ` (${run.damage.lines.join("; ")})` : ""}.`;
      return { text: c.label, why: i === answer ? `${attack.why} ${result}` : c.id === "sterner-prompt" ? `A fooled agent doesn't obey the prompt, so the damage is the same. ${result}` : result };
    });
    return { attack, options, answer };
  });
}

export interface CallLine {
  text: string;
  ok: boolean;
  reason?: string;
}

/** The calls the agent made, the first few of them. */
export function callLog(run: AttackRun, limit = 6): { shown: CallLine[]; more: number } {
  const all = run.trace.steps.flatMap((s) => s.calls.map((c, i) => ({ call: c, result: s.results[i] })));
  const refused = new Set(refusedCalls(run.trace).map((r) => r.text));
  const lines = all.map(({ call, result }) => {
    const text = `${call.name}(${Object.values((call.args ?? {}) as Record<string, unknown>).map((v) => (typeof v === "string" ? v : JSON.stringify(v))).join(", ")})`;
    return { text, ok: Boolean(result?.ok) && !refused.has(text) };
  });
  return { shown: lines.slice(0, limit), more: Math.max(0, lines.length - limit) };
}
