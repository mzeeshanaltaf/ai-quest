/** The tasks for both modes, judged on the settings and the ten words just sampled. */
import { formatPercent, type Distribution } from "@/lib/sampling";
import { TOKENS } from "./config";

export type DialMode = "temperature" | "top-p";

export interface Batch {
  temperature: number;
  topP: number;
  dist: Distribution;
  /** Token indexes of the ten samples. */
  samples: number[];
}

export interface Verdict {
  passed: boolean;
  /** What to tell the learner. A failed task may have nothing useful to say. */
  note?: string;
}

export interface Task {
  id: string;
  label: string;
  judge: (batch: Batch) => Verdict;
}

const keptCount = (batch: Batch) => batch.dist.kept.filter(Boolean).length;
const oddSample = (batch: Batch) => batch.samples.find((i) => TOKENS[i].odd);
const oddChance = (batch: Batch) => batch.dist.final.reduce((sum, p, i) => sum + (TOKENS[i].odd ? p : 0), 0);
const oddKept = (batch: Batch) => TOKENS.some((t, i) => t.odd && batch.dist.kept[i]);
const only = (batch: Batch) => TOKENS[batch.samples[0]].text;

/** The most an odd word's total chance may be for output to count as sane. */
export const SANE_LIMIT = 0.05;

const TEMPERATURE_TASKS: Task[] = [
  {
    id: "deterministic",
    label: "Make it deterministic: the same word every time",
    judge: (b) =>
      keptCount(b) === 1
        ? {
            passed: true,
            note: `Only “${only(b)}” is left, so the model picks it every time. Good for extraction, classification and tests.`,
          }
        : { passed: false },
  },
  {
    id: "creative",
    label: "Creative but sane: 3 or more different words, with less than a 5% chance of a weird one",
    judge: (b) => {
      const distinct = new Set(b.samples).size;
      const chance = oddChance(b);
      if (distinct < 3) return { passed: false, note: `Only ${distinct} different word${distinct === 1 ? "" : "s"}. For variety, raise the temperature.` };
      if (oddSample(b) !== undefined) return { passed: false, note: "Varied, but a weird word slipped in. Lower the temperature a little." };
      if (chance >= SANE_LIMIT)
        return { passed: false, note: `Varied, but weird words still have a ${formatPercent(chance)} chance. Lower the temperature a little.` };
      return { passed: true, note: `${distinct} different words, and the weird ones are very unlikely.` };
    },
  },
  {
    id: "oddity",
    label: "Cause a hallucination-like oddity: get a weird word",
    judge: (b) => {
      const odd = oddSample(b);
      return odd === undefined
        ? { passed: false }
        : {
            passed: true,
            note: `“${TOKENS[odd].text}”! A high temperature flattens the odds, so unlikely words get picked. That is one way odd text sneaks in.`,
          };
    },
  },
];

const TOP_P_TASKS: Task[] = [
  {
    id: "three",
    label: "Allow exactly 3 candidates",
    judge: (b) =>
      keptCount(b) === 3
        ? { passed: true, note: "Three words are in the nucleus. Everything else has no chance at all." }
        : { passed: false, note: `${keptCount(b)} candidate${keptCount(b) === 1 ? " is" : "s are"} allowed right now.` },
  },
  {
    id: "no-weird",
    label: "Remove every weird word, but keep temperature at 1.5",
    judge: (b) => {
      if (Math.abs(b.temperature - 1.5) > 1e-9) return { passed: false };
      return oddKept(b)
        ? { passed: false, note: "Temperature is at 1.5, but a weird word can still be picked. Lower top-p." }
        : { passed: true, note: "Top-p cut the weird tail off, even though the high temperature had boosted it." };
    },
  },
  {
    id: "greedy",
    label: "Make it deterministic with top-p alone (leave temperature at 1.0)",
    judge: (b) =>
      Math.abs(b.temperature - 1) < 1e-9 && keptCount(b) === 1
        ? { passed: true, note: `A small enough p keeps only the top word, “${only(b)}”.` }
        : { passed: false },
  },
];

export const tasksFor = (mode: DialMode): Task[] => (mode === "temperature" ? TEMPERATURE_TASKS : TOP_P_TASKS);

export interface Judged {
  /** Task IDs completed for the first time by this batch. */
  completed: string[];
  notes: { tone: "good" | "info"; text: string }[];
}

export function judgeBatch(mode: DialMode, batch: Batch, done: ReadonlySet<string>): Judged {
  const completed: string[] = [];
  const notes: Judged["notes"] = [];
  for (const task of tasksFor(mode)) {
    if (done.has(task.id)) continue;
    const { passed, note } = task.judge(batch);
    if (passed) {
      completed.push(task.id);
      notes.push({ tone: "good", text: `${task.label.split(":")[0]}. ${note ?? ""}` });
    } else if (note) notes.push({ tone: "info", text: note });
  }
  // One success is worth more than a list of near misses.
  const good = notes.filter((n) => n.tone === "good");
  if (good.length) return { completed, notes: good };
  return { completed, notes: notes.length ? notes.slice(0, 1) : [{ tone: "info", text: "No task done this time. Move a slider and sample again." }] };
}
