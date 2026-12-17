/** Budget Cutter: pick the first lever for five cost profiles, then choose up to four levers for Acme Assist. */
import { BUDGET_TARGETS, EVAL_LABEL, EVAL_SET } from "@/data/topics/ai-app-engineering/evalSet";
import { applyLevers, budgetTargetsMet, judgeLevers, LEVER_IDS, LEVERS, type BudgetVerdict, type LeverId, type LeverResult } from "@/lib/appeng/cost";

export { MAX_SCORE } from "./max";
export { BUDGET_TARGETS, EVAL_LABEL, LEVERS, LEVER_IDS };

export const TEST_RUNS = 3;
export const MAX_LEVERS = 4;

export interface Profile {
  id: string;
  title: string;
  about: string;
  /** Right first, then the two it isn't. */
  options: { lever: LeverId; text: string; why: string }[];
}

export const PROFILES: readonly Profile[] = [
  {
    id: "prompt",
    title: "A 6,000-token system prompt, sent unchanged on every call",
    about: "Most of what each request costs is the same start of the prompt, again and again.",
    options: [
      { lever: "prompt-cache", text: "Prompt caching, and trim what you can", why: "The repeated start is exactly what the provider's prompt caching bills at a fraction. Trimming it shrinks it for good." },
      { lever: "batch", text: "A batch API", why: "Batch pricing needs work that can wait hours. These are live conversations." },
      { lever: "small-all", text: "The small model for everything", why: "It cuts the price, and it also cuts quality across the board. Remove the waste first." },
    ],
  },
  {
    id: "report",
    title: "A nightly report over 10,000 tickets",
    about: "Nobody reads it before morning.",
    options: [
      { lever: "batch", text: "A batch API", why: "Work that can wait is what batch pricing is for: about half the price, with results in hours." },
      { lever: "reply-cache", text: "Cache the replies", why: "Ten thousand different tickets rarely repeat, so there is little to reuse." },
      { lever: "fewer-chunks", text: "Retrieve fewer chunks", why: "A report needs its evidence, and the bigger saving is waiting for a cheaper price." },
    ],
  },
  {
    id: "faq",
    title: "Free-plan users asking the same 20 help-centre questions",
    about: "Thousands of requests a day, but only a few distinct questions.",
    options: [
      { lever: "reply-cache", text: "Cache replies to repeated questions", why: "The same question gets the stored answer: no model call at all." },
      { lever: "short-output", text: "Ask for shorter replies", why: "It trims each call, but every repeat still pays for a model call. A cache pays for none." },
      { lever: "route", text: "Route with a cascade", why: "A cheaper call is still a call. A cache answers without one." },
    ],
  },
  {
    id: "output",
    title: "Replies three times longer than they need to be",
    about: "Customers skim them, and output tokens cost the most.",
    options: [
      { lever: "short-output", text: "Cap and shorten the output", why: "Output tokens are priced higher and written one at a time, so shorter replies save money and time." },
      { lever: "prompt-cache", text: "Prompt caching", why: "It discounts the input. The problem here is the output." },
      { lever: "fewer-chunks", text: "Retrieve fewer chunks", why: "That trims the input, and the long replies stay long." },
    ],
  },
  {
    id: "easy",
    title: "Most requests are easy, and all of them go to the large model",
    about: "A thank-you and a policy dispute cost the same today.",
    options: [
      { lever: "route", text: "Route easy requests to a small model", why: "Most requests are easy, so most calls drop to a tenth of the price, and a check escalates the rest." },
      { lever: "trim-prompt", text: "Trim the system prompt", why: "It helps everywhere a little. The big lever is who answers." },
      { lever: "batch", text: "A batch API", why: "These are live conversations. They can't wait for hours." },
    ],
  },
];

export const BASELINE = applyLevers(EVAL_SET, []);

export interface LeverRun {
  result: LeverResult;
  verdict: BudgetVerdict;
  met: number;
  /** For each lever chosen: what it saves alone, and what it adds to this set. */
  contributions: { lever: LeverId; alone: number; inSet: number }[];
}

export function runLevers(levers: readonly LeverId[]): LeverRun {
  const result = applyLevers(EVAL_SET, levers);
  const verdict = judgeLevers(result, BASELINE, BUDGET_TARGETS);
  const contributions = levers.map((lever) => ({
    lever,
    alone: BASELINE.per1000 - applyLevers(EVAL_SET, [lever]).per1000,
    inSet: applyLevers(EVAL_SET, levers.filter((l) => l !== lever)).per1000 - result.per1000,
  }));
  return { result, verdict, met: budgetTargetsMet(verdict), contributions };
}
