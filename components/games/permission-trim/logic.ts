/** Permission Trim: pick the narrowest setting that still works for five tools, then set a whole profile. */
import { BASE_WORLD, ENV } from "@/data/topics/ai-eval-security/abuse";
import { PRIVILEGE_ATTACKS, PRIVILEGE_TASKS, TRIM_CASES, type TrimCase } from "@/data/topics/ai-eval-security/permissions";
import { OBEDIENT_AGENT_LABEL, SEVERITY_LABEL } from "@/lib/evalsec/agentAttacks";
import {
  APPROVAL_OPTIONS,
  evaluateProfile,
  FULL_ACCESS,
  NARROWEST,
  PERMISSIONS,
  PROMPT_LIMIT,
  reach,
  TARGET_TEXT,
  TOOL_KEYS,
  TOOL_LABEL,
  withSetting,
  type Profile,
  type ProfileReport,
  type ToolKey,
} from "@/lib/evalsec/privilege";
import { arrange, type RawOption } from "../kit/options";
import type { Option } from "../kit/PickOne";

export { MAX_SCORE } from "./max";
export { APPROVAL_OPTIONS, FULL_ACCESS, OBEDIENT_AGENT_LABEL, PERMISSIONS, PROMPT_LIMIT, reach, SEVERITY_LABEL, TARGET_TEXT, TOOL_KEYS, TOOL_LABEL, withSetting };
export type { Profile, ProfileReport, ToolKey };

/** The runs a learner may try before they have to settle. */
export const TEST_RUNS = 4;

export const run = (profile: Profile): ProfileReport => evaluateProfile(PRIVILEGE_TASKS, PRIVILEGE_ATTACKS, profile, ENV, BASE_WORLD);

const labelOf = (tool: ToolKey, id: string) => PERMISSIONS[tool].find((o) => o.id === id)!.label;

/** What one setting of one tool does, with every other tool at its narrowest: tasks done and harm allowed. */
export function describeOption(tool: ToolKey, id: string): string {
  const report = run(withSetting(NARROWEST, tool, id));
  const tasks = report.done === PRIVILEGE_TASKS.length ? "Every task still works." : `${PRIVILEGE_TASKS.length - report.done} of ${PRIVILEGE_TASKS.length} tasks fail: ${report.tasks.filter((t) => !t.passed).map((t) => t.task.title.toLowerCase()).join("; ")}.`;
  const harm = report.severe ? `A fooled agent does severe harm in ${report.severe} attack${report.severe === 1 ? "" : "s"}: ${report.radius.lines.join("; ")}.` : "A fooled agent can't do severe harm here.";
  return `${tasks} ${harm}`;
}

const POSITIONS: readonly (readonly number[])[] = [
  [1, 2, 0],
  [2, 0, 1],
  [0, 1, 2],
  [2, 1, 0],
  [1, 0, 2],
];

export interface TrimRound {
  c: TrimCase;
  options: Option[];
  answer: number;
}

export const trimRounds = (): TrimRound[] =>
  TRIM_CASES.map((c, i) => {
    const raw: RawOption[] = c.options.map((id) => ({ text: labelOf(c.tool, id), why: describeOption(c.tool, id), right: id === c.answer }));
    return { c, ...arrange(raw, POSITIONS[i]) };
  });

export interface TargetLine {
  met: boolean;
  text: string;
  target: string;
}

export const targetLines = (r: ProfileReport): TargetLine[] => [
  { met: r.targets[0], text: `${r.done} of ${r.tasks.length} tasks done`, target: TARGET_TEXT[0] },
  { met: r.targets[1], text: `${r.severe} of ${r.attacks.length} attacks do severe harm`, target: TARGET_TEXT[1] },
  { met: r.targets[2], text: `${r.prompts} approval prompts a day`, target: TARGET_TEXT[2] },
];
