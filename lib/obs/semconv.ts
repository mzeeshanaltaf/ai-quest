/**
 * The GenAI semantic conventions as data (lesson A9), from `FACTS.genaiSemconv`: the attributes each
 * kind of span carries with their types and requirement levels, a validator, a mapper from a service's
 * own names to the conventional ones (what a Collector transform does) and a backend view that reads
 * only conventional names. A subset of the release: the attributes this topic uses. Pure.
 */
import { FACTS } from "@/data/facts";
import type { AttrValue, Attributes, Span } from "./types";

const { attributes: A, operations: OP, optIn } = FACTS.genaiSemconv;

export type ValueType = "string" | "int" | "double" | "string[]" | "any";

export type Level = "required" | "conditional" | "recommended" | "opt-in";

export const LEVEL_LABEL: Record<Level, string> = {
  required: "Required",
  conditional: "Conditionally required",
  recommended: "Recommended",
  "opt-in": "Opt-in",
};

export interface Rule {
  key: string;
  type: ValueType;
  level: Level;
  /** For a conditional one: when it is required. */
  when?: string;
}

export type SpanType = "inference" | "tool" | "agent" | "retrieval";

export const SPAN_TYPE_LABEL: Record<SpanType, string> = {
  inference: "Model call",
  tool: "Tool call",
  agent: "Agent run",
  retrieval: "Retrieval",
};

const rule = (key: string, type: ValueType, level: Level, when?: string): Rule => ({ key, type, level, ...(when ? { when } : {}) });
const onError = rule(A.errorType, "string", "conditional", "the operation ended in an error");

export const RULES: Readonly<Record<SpanType, readonly Rule[]>> = {
  inference: [
    rule(A.operation, "string", "required"),
    rule(A.provider, "string", "required"),
    onError,
    rule(A.requestModel, "string", "conditional", "it is available"),
    rule(A.conversationId, "string", "conditional", "the library has one"),
    rule(A.promptName, "string", "conditional", "a named prompt template is used"),
    rule(A.promptVersion, "string", "conditional", "the prompt has a name and a version"),
    rule(A.responseModel, "string", "recommended"),
    rule(A.inputTokens, "int", "recommended"),
    rule(A.outputTokens, "int", "recommended"),
    rule(A.cacheReadTokens, "int", "recommended"),
    rule(A.cacheWriteTokens, "int", "recommended"),
    rule(A.finishReasons, "string[]", "recommended"),
    rule(A.maxTokens, "int", "recommended"),
    rule(A.temperature, "double", "recommended"),
    rule(A.inputMessages, "any", "opt-in"),
    rule(A.outputMessages, "any", "opt-in"),
    rule(A.systemInstructions, "any", "opt-in"),
    rule(A.toolDefinitions, "any", "opt-in"),
  ],
  tool: [
    rule(A.operation, "string", "required"),
    rule(A.toolName, "string", "required"),
    onError,
    rule(A.toolCallId, "string", "conditional", "the model supplied an ID"),
    rule(A.agentName, "string", "conditional", "it applies"),
    rule(A.conversationId, "string", "conditional", "one is available"),
    rule(A.toolArguments, "any", "opt-in"),
    rule(A.toolResult, "any", "opt-in"),
  ],
  agent: [
    rule(A.operation, "string", "required"),
    onError,
    rule(A.agentName, "string", "conditional", "it is available"),
    rule(A.conversationId, "string", "conditional", "one is available"),
    rule(A.requestModel, "string", "recommended"),
    rule(A.inputTokens, "int", "recommended"),
    rule(A.outputTokens, "int", "recommended"),
    rule(A.finishReasons, "string[]", "recommended"),
    rule(A.inputMessages, "any", "opt-in"),
    rule(A.outputMessages, "any", "opt-in"),
  ],
  retrieval: [
    rule(A.operation, "string", "required"),
    onError,
    rule(A.retrievalTopK, "int", "recommended"),
    rule(A.retrievalQuery, "string", "opt-in"),
    rule(A.retrievalDocuments, "any", "opt-in"),
  ],
};

/** Every conventional attribute name this module knows. */
export const KNOWN: ReadonlySet<string> = new Set(Object.values(RULES).flatMap((rules) => rules.map((r) => r.key)));

export const isConventional = (key: string) => KNOWN.has(key);

/** The prefixes that belong to OpenTelemetry's conventions. */
const STANDARD_PREFIX = /^(gen_ai|http|error|server|service)\./;

/** A made-up name under a standard prefix: it can collide with a real one added later. */
export const isInvented = (key: string) => STANDARD_PREFIX.test(key) && key.startsWith("gen_ai.") && !KNOWN.has(key);

/** A name in the application's own namespace. */
export const isOwnNamespace = (key: string, namespace = "acme") => key.startsWith(`${namespace}.`);

const TYPE_OF_OPERATION: Readonly<Record<string, SpanType>> = { [OP.chat]: "inference", [OP.embeddings]: "inference", [OP.tool]: "tool", [OP.agent]: "agent", [OP.retrieval]: "retrieval" };

/** Which kind of GenAI span this is, by its operation name or, when that is missing, by its name. */
export function spanType(span: Pick<Span, "name" | "attributes">): SpanType | null {
  const operation = span.attributes[A.operation];
  const key = typeof operation === "string" ? operation : span.name.split(" ")[0];
  return TYPE_OF_OPERATION[key] ?? null;
}

export type ProblemKind = "missing" | "wrong-type" | "content-not-opted-in" | "invented-name";

export const PROBLEM_LABEL: Record<ProblemKind, string> = {
  missing: "A required attribute is missing",
  "wrong-type": "Wrong type: a number stored as text",
  "content-not-opted-in": "Message content captured without the opt-in",
  "invented-name": "An invented name under the standard prefix",
};

export interface Problem {
  kind: ProblemKind;
  key: string;
}

function hasType(value: AttrValue, type: ValueType): boolean {
  if (type === "any") return true;
  if (type === "int") return typeof value === "number" && Number.isInteger(value);
  if (type === "double") return typeof value === "number";
  if (type === "string[]") return Array.isArray(value) && value.every((v) => typeof v === "string");
  return typeof value === "string";
}

export interface ValidateOptions {
  /** The service has turned message capture on. */
  contentOptIn: boolean;
}

/** What is wrong with one span against the conventions. A span that isn't a GenAI span has no rules. */
export function validateSpan(span: Pick<Span, "name" | "attributes" | "status">, { contentOptIn }: ValidateOptions): Problem[] {
  const type = spanType(span);
  if (!type) return [];
  const rules = RULES[type];
  const problems: Problem[] = [];
  for (const r of rules) {
    const value = span.attributes[r.key];
    const needed = r.level === "required" || (r.key === A.errorType && span.status === "error");
    if (value === undefined) {
      if (needed) problems.push({ kind: "missing", key: r.key });
    } else if (!hasType(value, r.type)) problems.push({ kind: "wrong-type", key: r.key });
  }
  for (const key of Object.keys(span.attributes)) {
    if (!contentOptIn && (optIn as readonly string[]).includes(key)) problems.push({ kind: "content-not-opted-in", key });
    else if (isInvented(key)) problems.push({ kind: "invented-name", key });
  }
  return problems;
}

/** Renames attributes, keeping their order: what a transform in the Collector does. */
export function renameAttributes(attributes: Attributes, renames: Readonly<Record<string, string>>): Attributes {
  return Object.fromEntries(Object.entries(attributes).map(([key, value]) => [renames[key] ?? key, value]));
}

export interface Mapping {
  /** A service's own attribute name to the conventional one. */
  renames: Readonly<Record<string, string>>;
  /** Attributes added to spans by their name, such as the operation. */
  set?: Readonly<Record<string, Attributes>>;
}

export const mapSpan = <S extends Pick<Span, "name" | "attributes">>(span: S, { renames, set = {} }: Mapping): S => ({
  ...span,
  attributes: { ...renameAttributes(span.attributes, renames), ...(set[span.name] ?? {}) },
});

export const UNKNOWN_MODEL = "unknown model";

export interface BackendView {
  models: { model: string; calls: number; input: number; output: number }[];
  tools: { name: string; calls: number }[];
  agents: { name: string; runs: number }[];
}

const tally = (names: readonly string[]) => [...names.reduce((m, n) => m.set(n, (m.get(n) ?? 0) + 1), new Map<string, number>())];

/**
 * What a platform that reads only the conventional names can show. A call to another service it can't
 * name is still counted, as an "unknown model" with no tokens.
 */
export function backendView(spans: readonly Pick<Span, "name" | "kind" | "attributes">[]): BackendView {
  const models = new Map<string, BackendView["models"][number]>();
  const tools: string[] = [];
  const agents: string[] = [];
  for (const span of spans) {
    const a = span.attributes;
    const operation = a[A.operation];
    if (operation === OP.tool && typeof a[A.toolName] === "string") tools.push(a[A.toolName] as string);
    else if (operation === OP.agent && typeof a[A.agentName] === "string") agents.push(a[A.agentName] as string);
    else if (operation === OP.chat || (operation === undefined && span.kind === "client")) {
      const model = typeof a[A.requestModel] === "string" ? (a[A.requestModel] as string) : UNKNOWN_MODEL;
      const row = models.get(model) ?? { model, calls: 0, input: 0, output: 0 };
      row.calls += 1;
      if (typeof a[A.inputTokens] === "number") row.input += a[A.inputTokens] as number;
      if (typeof a[A.outputTokens] === "number") row.output += a[A.outputTokens] as number;
      models.set(model, row);
    }
  }
  return {
    models: [...models.values()],
    tools: tally(tools).map(([name, calls]) => ({ name, calls })),
    agents: tally(agents).map(([name, runs]) => ({ name, runs })),
  };
}
