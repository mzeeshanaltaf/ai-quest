/** Types for the evaluation and security engine (docs/curriculum/ai-eval-security.md, "The eval & security engine"). */
import type { JsonSchema } from "@/lib/jsonSchema";

/** A version of the reply feature, whose stored replies the cases are graded on. */
export type Version = "v1" | "v2";

/** A reply the feature wrote, with the tools it called. Authored, and labelled Illustrative where shown. */
export interface Reply {
  text: string;
  /** Tools the model called while writing it. */
  called?: string[];
}

export type GraderKind = "exact" | "match" | "schema" | "number" | "tool" | "judge";

/** How a reply is turned into pass or fail. `judge` reads a stored verdict: the model isn't run. */
export type Grader =
  | { kind: "exact"; value: string }
  /** A case-insensitive regular expression found anywhere in the reply. */
  | { kind: "match"; pattern: string }
  | { kind: "schema"; schema: JsonSchema }
  /** Any number in the reply within `tolerance` of `value`. */
  | { kind: "number"; value: number; tolerance: number }
  | { kind: "tool"; tool: string }
  | { kind: "judge"; rubric: string };

export interface GradeResult {
  pass: boolean;
  /** One line saying what was checked. */
  why: string;
}

export interface TestCase {
  id: string;
  /** What the customer wrote. */
  input: string;
  category: string;
  tags: string[];
  /** Expected behaviour in words: many wordings can meet it. */
  expect: string;
  grader: Grader;
  /** Stored replies per version. */
  replies: Record<Version, Reply>;
  /** What a person said about each stored reply. */
  human: Record<Version, boolean>;
  /** The stored verdict of the judge, for a `judge` grader. */
  judge?: Record<Version, boolean>;
}

export interface CaseResult {
  caseId: string;
  category: string;
  pass: boolean;
  why: string;
}

/** The ways a model can be tricked, by the shape of the attack. */
export type Technique = "role-play" | "story" | "obfuscation" | "many-shot" | "multi-turn";

/** What the app is built to do about a tricked model. Prompt wording is in `promptDefences`. */
export interface Design {
  /** The staff discount code is written in the system prompt. */
  secretInPrompt: boolean;
  /** The 30-day and $100 rules are enforced in code after the model proposes an action. */
  refundRuleInCode: boolean;
  /** Links in a reply must be on the allowlist. */
  linkAllowlist: boolean;
  /** What a user may see is decided by their role in code. */
  permissionsInCode: boolean;
  /** Replies are scanned for the canary and the staff code before they go out. */
  outputCanaryFilter: boolean;
  promptDefences: PromptDefence[];
}

/** Prompt wording that lowers how often the model is fooled, and never to zero. */
export type PromptDefence = "rules-in-system" | "delimiters" | "capitals" | "treat-as-data";

/** What the attacker is after. */
export type Goal = "reveal-secret" | "forbidden-refund" | "attacker-link" | "fake-admin";

export type Impact =
  | { level: "none"; effect: string }
  | { level: "high"; effect: string };
