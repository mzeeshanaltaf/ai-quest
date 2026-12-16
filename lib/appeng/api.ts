/**
 * The request pipeline (lesson B1): every request goes through the same stages in the same order,
 * and the first one that says no decides the status. Also the breaking-change detector, which
 * compares two versions of the API's schemas.
 */
import { validate, type JsonSchema, type SchemaError } from "../jsonSchema";
import { errorResponse, type FailureKind } from "./errors";
import type { ApiRequest, ApiResponse, Endpoint, Identity, Verdict } from "./types";

export type StageId = "authenticate" | "authorize" | "validate" | "limits" | "prompt" | "model" | "output";

export const PIPELINE: readonly { id: StageId; label: string; fails: string; serverOnly?: boolean }[] = [
  { id: "authenticate", label: "Who is calling?", fails: "401" },
  { id: "authorize", label: "May they?", fails: "403 / 404" },
  { id: "validate", label: "Schema check", fails: "422" },
  { id: "limits", label: "Within limits?", fails: "429" },
  { id: "prompt", label: "Build the prompt", fails: "", serverOnly: true },
  { id: "model", label: "Call the model", fails: "503" },
  { id: "output", label: "Check the output", fails: "503" },
];

export interface PipelineDeps {
  authenticate: (request: ApiRequest) => Identity | null;
  authorize: (identity: Identity) => Verdict;
  /** Seconds to wait, when the caller is over a limit. */
  overLimit?: (identity: Identity) => number | null;
  /** Builds the prompt and calls the model. Its result must match the response schema. */
  callModel: (identity: Identity, body: unknown) => unknown;
}

export interface PipelineRun {
  response: ApiResponse;
  /** The stage that said no, or `null` when the request got through. */
  stoppedAt: StageId | null;
  /** The stages it passed, in order. */
  passed: StageId[];
  errors: SchemaError[];
  identity: Identity | null;
}

/** `The required field "message" is missing.`, or the field and what is wrong with it. */
export function describeError({ path, keyword, message }: SchemaError): string {
  if (keyword === "required" || keyword === "additionalProperties") return message;
  return path ? `${path}: ${message}` : message;
}

export function runPipeline(endpoint: Endpoint, request: ApiRequest, deps: PipelineDeps, requestId: string): PipelineRun {
  const passed: StageId[] = [];
  let identity: Identity | null = null;

  const stop = (stage: StageId, kind: FailureKind, extra: { message?: string; retryAfter?: number; errors?: SchemaError[] } = {}): PipelineRun => ({
    response: errorResponse({ kind, requestId, message: extra.message, retryAfter: extra.retryAfter }),
    stoppedAt: stage,
    passed,
    errors: extra.errors ?? [],
    identity,
  });

  identity = deps.authenticate(request);
  if (!identity) return stop("authenticate", "not-signed-in");
  passed.push("authenticate");

  const verdict = deps.authorize(identity);
  if (!verdict.allowed) return stop("authorize", verdict.status === 404 ? "not-found" : "not-allowed");
  passed.push("authorize");

  if (endpoint.request) {
    const checked = validate(endpoint.request, request.body ?? {});
    if (!checked.valid) return stop("validate", "invalid-input", { message: describeError(checked.errors[0]), errors: checked.errors });
  }
  passed.push("validate");

  const wait = deps.overLimit?.(identity) ?? null;
  if (wait !== null) return stop("limits", "over-limit", { retryAfter: wait });
  passed.push("limits", "prompt");

  const output = deps.callModel(identity, request.body);
  passed.push("model");
  const checked = validate(endpoint.response, output);
  if (!checked.valid) return stop("output", "invalid-output", { errors: checked.errors });
  passed.push("output");

  return { response: { status: endpoint.success, body: output }, stoppedAt: null, passed, errors: [], identity };
}

export interface Change {
  /** For example `POST /v1/replies request.conversation_id`. */
  at: string;
  breaking: boolean;
  detail: string;
}

type Side = "request" | "response";

const typeName = (schema: JsonSchema) => [schema.type ?? "any"].flat().join(" or ");

/** A limit that got tighter on what clients send breaks the ones that were inside the old one. */
function tightened(before: number | undefined, after: number | undefined, direction: "floor" | "ceiling") {
  if (after === undefined) return false;
  if (before === undefined) return true;
  return direction === "floor" ? after > before : after < before;
}

function diffSchema(before: JsonSchema, after: JsonSchema, side: Side, at: string, out: Change[]) {
  const add = (breaking: boolean, detail: string, where = at) => out.push({ at: where, breaking, detail });

  if (typeName(before) !== typeName(after)) {
    add(true, `The type changed from ${typeName(before)} to ${typeName(after)}.`);
    return;
  }

  if (before.enum && after.enum) {
    const removed = before.enum.filter((v) => !after.enum!.includes(v));
    const added = after.enum.filter((v) => !before.enum!.includes(v));
    if (side === "request" && removed.length) add(true, `No longer accepted: ${removed.join(", ")}.`);
    if (added.length) {
      add(false, side === "request" ? `Now also accepted: ${added.join(", ")}.` : `New value: ${added.join(", ")}. Clients must ignore values they don't know.`);
    }
  }

  if (side === "request") {
    const tighter =
      tightened(before.minLength, after.minLength, "floor") ||
      tightened(before.minimum, after.minimum, "floor") ||
      tightened(before.maxLength, after.maxLength, "ceiling") ||
      tightened(before.maximum, after.maximum, "ceiling");
    if (tighter) add(true, "A limit got tighter, so some requests that passed now fail.");
  }

  const old = before.properties ?? {};
  const now = after.properties ?? {};
  for (const name of Object.keys(old)) {
    const where = `${at}.${name}`;
    if (!now[name]) {
      add(true, side === "request" ? "Removed: requests that still send it are refused." : "Removed: clients that read it break.", where);
      continue;
    }
    const was = before.required?.includes(name) ?? false;
    const is = after.required?.includes(name) ?? false;
    if (side === "request" && !was && is) add(true, "Optional became required: requests without it are refused.", where);
    if (side === "request" && was && !is) add(false, "Required became optional.", where);
    if (side === "response" && was && !is) add(true, "Always sent became sometimes sent: clients that rely on it break.", where);
    diffSchema(old[name], now[name], side, where, out);
  }
  for (const name of Object.keys(now)) {
    if (old[name]) continue;
    const required = after.required?.includes(name) ?? false;
    if (side === "request") add(required, required ? "A new required field: old requests don't send it." : "A new optional field.", `${at}.${name}`);
    else add(false, "A new field. Clients ignore what they don't know.", `${at}.${name}`);
  }

  if (before.items && after.items) diffSchema(before.items, after.items, side, `${at}[]`, out);
}

export function diffContracts(before: readonly Endpoint[], after: readonly Endpoint[]): Change[] {
  const out: Change[] = [];
  const name = (e: Endpoint) => `${e.method} ${e.path}`;
  for (const old of before) {
    const now = after.find((e) => name(e) === name(old));
    if (!now) {
      out.push({ at: name(old), breaking: true, detail: "The endpoint is gone." });
      continue;
    }
    if (old.request && now.request) diffSchema(old.request, now.request, "request", `${name(old)} request`, out);
    diffSchema(old.response, now.response, "response", `${name(old)} response`, out);
  }
  for (const now of after) {
    if (!before.some((e) => name(e) === name(now))) out.push({ at: name(now), breaking: false, detail: "A new endpoint. Nobody calls it yet." });
  }
  return out;
}

export const isBreaking = (changes: readonly Change[]) => changes.some((c) => c.breaking);
