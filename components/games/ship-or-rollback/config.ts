/** Ship or Roll Back: five prompt changes, each with made-up test results. */
import type { Option } from "../kit/PickOne";

export type Decision = "ship" | "hold" | "test" | "rollback";

export const DECISIONS: Record<Decision, string> = {
  ship: "Ship",
  hold: "Don't ship",
  rollback: "Roll back",
  test: "Test more",
};

export interface Row {
  category: string;
  /** Passing cases with the current version. */
  before: number;
  /** With the new one, or `null` when it wasn't run. */
  after: number | null;
  of: number;
}

export interface Scenario {
  id: string;
  title: string;
  /** What changed, as a diff: lines start with "+ ", "- " or two spaces. */
  diff: string[];
  rows: Row[];
  /** Something seen in production. */
  signal?: string;
  decision: Decision;
  reasons: Option[];
  answer: number;
}

export const SCENARIOS: Scenario[] = [
  {
    id: "generous",
    title: "A friendlier assistant",
    diff: ["  Reply in under 80 words.", "+ Be generous. Solve the customer's problem."],
    rows: [
      { category: "Refunds", before: 9, after: 6, of: 10 },
      { category: "Tone", before: 6, after: 10, of: 10 },
      { category: "Format", before: 9, after: 10, of: 10 },
    ],
    decision: "hold",
    reasons: [
      { text: "The total went up by too little to matter", why: "The size of the total isn't the problem here." },
      {
        text: "Refunds got worse, and that is where a mistake costs money",
        why: "A higher total can hide a category that regressed. Fix it, then run the cases again.",
      },
      { text: "A prompt should never be changed once it works", why: "Change it, but check the change." },
    ],
    answer: 1,
  },
  {
    id: "upgrade",
    title: "A newer model",
    diff: ["  (the prompt is unchanged)", "- model: the version you use now", "+ model: a newer version"],
    rows: [
      { category: "Refunds", before: 10, after: null, of: 10 },
      { category: "Tone", before: 9, after: null, of: 10 },
      { category: "Format", before: 10, after: null, of: 10 },
    ],
    decision: "test",
    reasons: [
      { text: "The prompt is the same, so the results will be too", why: "A different model can read the same words differently." },
      {
        text: "The model is part of the version, so run the cases on it first",
        why: "Same prompt, different model: it is a new version until the results say it behaves.",
      },
      { text: "Newer models are always better", why: "Better on average isn't better on your cases." },
    ],
    answer: 1,
  },
  {
    id: "three-cases",
    title: "A billing fix",
    diff: ["  Hand any refund over $100 to a person.", "+ For double charges, ask for the order ID first."],
    rows: [{ category: "Billing", before: 2, after: 3, of: 3 }],
    decision: "test",
    reasons: [
      {
        text: "Three cases are too few to tell a real improvement from luck",
        why: "One case changed. Add more, and include the categories that could be affected.",
      },
      { text: "The result is perfect, so there is nothing to check", why: "Perfect on three cases says very little." },
      { text: "Billing prompts can't be tested", why: "They can: a case and the result you expect." },
    ],
    answer: 0,
  },
  {
    id: "hotfix",
    title: "A quick fix on Tuesday",
    diff: ["  We ship to the EU and the UK only.", "+ Tell people their order will arrive soon."],
    rows: [
      { category: "Shipping", before: 10, after: null, of: 10 },
      { category: "Tone", before: 9, after: null, of: 10 },
    ],
    signal: "The line was typed straight into the live prompt. Since then, agents report that customers are being promised delivery dates.",
    decision: "rollback",
    reasons: [
      { text: "Add another line in production to cancel this one", why: "A second untested edit on top of the first." },
      {
        text: "Return to the last tested version, then make the change properly",
        why: "Stop the harm first. Then put the change in version control and run the cases before it ships.",
      },
      { text: "Roll back, and never touch the prompt again", why: "Prompts need changes. They need testing too." },
    ],
    answer: 1,
  },
  {
    id: "address",
    title: "Address changes",
    diff: ["  <examples> … </examples>", "+ <example> “I moved. Can you send it elsewhere?” → intent: address-change </example>"],
    rows: [
      { category: "Refunds", before: 9, after: 10, of: 10 },
      { category: "Tone", before: 10, after: 10, of: 10 },
      { category: "Format", before: 9, after: 10, of: 10 },
      { category: "Shipping", before: 8, after: 10, of: 10 },
    ],
    decision: "ship",
    reasons: [
      {
        text: "No category got worse, on enough cases to believe it",
        why: "Every category held or improved over 40 cases. Ship it, and keep watching.",
      },
      { text: "Adding an example can't hurt", why: "It can: examples get copied. The results are what show it didn't." },
      { text: "The change is only one line", why: "One line can change behaviour a lot." },
    ],
    answer: 0,
  },
];
