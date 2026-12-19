/**
 * Traces (lesson B1): IDs in the W3C format from a seeded generator, the `traceparent` header,
 * building the span tree, checking it, and reading it: self time, what ran in parallel, the critical
 * path and the waterfall layout. Pure and deterministic.
 */
import { seededRandom } from "../random";
import type { Span } from "./types";

// ---------------------------------------------------------------------------------------------
// IDs

const hex = (rng: () => number, bytes: number) => {
  let out = "";
  for (let i = 0; i < bytes; i++) out += Math.floor(rng() * 256).toString(16).padStart(2, "0");
  return out;
};

const zero = (id: string) => /^0+$/.test(id);

export interface IdGenerator {
  /** 32 lowercase hex characters (16 bytes), never all zeros. */
  traceId: () => string;
  /** 16 lowercase hex characters (8 bytes), never all zeros. */
  spanId: () => string;
}

/** Trace and span IDs from a seed, so the same day always has the same IDs. */
export function createIds(seed: number): IdGenerator {
  const rng = seededRandom(seed);
  const make = (bytes: number) => {
    let id = hex(rng, bytes);
    while (zero(id)) id = hex(rng, bytes);
    return id;
  };
  return { traceId: () => make(16), spanId: () => make(8) };
}

// ---------------------------------------------------------------------------------------------
// The W3C `traceparent` header: version-traceid-parentid-flags.

export interface TraceContext {
  traceId: string;
  /** The span in the calling service that the next span hangs under. */
  spanId: string;
  sampled: boolean;
}

export const encodeTraceparent = ({ traceId, spanId, sampled }: TraceContext) => `00-${traceId}-${spanId}-${sampled ? "01" : "00"}`;

export type Parsed = { ok: true; context: TraceContext; version: string } | { ok: false; error: string };

/**
 * Parses and validates a header the way the W3C Trace Context specification says: lowercase hex,
 * version `ff` forbidden, exactly four fields for version 00, and no all-zero trace or parent ID.
 * A receiver that gets an invalid header starts a new trace.
 */
export function parseTraceparent(header: string): Parsed {
  const parts = header.trim().split("-");
  const [version, traceId, spanId, flags] = parts;
  if (!/^[0-9a-f]{2}$/.test(version ?? "")) return { ok: false, error: "The version must be two lowercase hex digits." };
  if (version === "ff") return { ok: false, error: "Version ff is forbidden." };
  if (parts.length < 4 || (version === "00" && parts.length !== 4)) return { ok: false, error: "Version 00 has exactly four fields: version, trace ID, parent ID and flags." };
  if (!/^[0-9a-f]{32}$/.test(traceId)) return { ok: false, error: "The trace ID must be 32 lowercase hex digits." };
  if (zero(traceId)) return { ok: false, error: "An all-zero trace ID is invalid." };
  if (!/^[0-9a-f]{16}$/.test(spanId)) return { ok: false, error: "The parent ID must be 16 lowercase hex digits." };
  if (zero(spanId)) return { ok: false, error: "An all-zero parent ID is invalid." };
  if (!/^[0-9a-f]{2}$/.test(flags)) return { ok: false, error: "The flags must be two lowercase hex digits." };
  return { ok: true, version, context: { traceId, spanId, sampled: (parseInt(flags, 16) & 1) === 1 } };
}

// ---------------------------------------------------------------------------------------------
// The tree

export const duration = (span: Span) => (span.end ?? span.start) - span.start;

export interface SpanNode {
  span: Span;
  children: SpanNode[];
}

/** Roots and their children, each sorted by start time. Spans whose parent isn't here are `orphans`. */
export function buildTree(spans: readonly Span[]): { roots: SpanNode[]; orphans: Span[] } {
  const nodes = new Map(spans.map((s) => [s.spanId, { span: s, children: [] as SpanNode[] }]));
  const roots: SpanNode[] = [];
  const orphans: Span[] = [];
  for (const node of nodes.values()) {
    const parent = node.span.parentSpanId === null ? undefined : nodes.get(node.span.parentSpanId);
    if (node.span.parentSpanId === null) roots.push(node);
    else if (parent && parent.span.traceId === node.span.traceId) parent.children.push(node);
    else orphans.push(node.span);
  }
  const byStart = (a: SpanNode, b: SpanNode) => a.span.start - b.span.start;
  for (const node of nodes.values()) node.children.sort(byStart);
  return { roots: roots.sort(byStart), orphans };
}

export const childrenOf = (spans: readonly Span[], spanId: string) => spans.filter((s) => s.parentSpanId === spanId && s.spanId !== spanId);

export type IssueKind = "orphan" | "no-root" | "several-roots" | "clock-skew" | "unended";

export interface Issue {
  kind: IssueKind;
  spanId: string | null;
  message: string;
}

/** What is wrong with one trace's spans. */
export function validateTrace(spans: readonly Span[]): Issue[] {
  const issues: Issue[] = [];
  const byId = new Map(spans.map((s) => [s.spanId, s]));
  const roots = spans.filter((s) => s.parentSpanId === null);
  if (roots.length === 0 && spans.length) issues.push({ kind: "no-root", spanId: null, message: "No span is the root: the request's own span never arrived." });
  if (roots.length > 1) issues.push({ kind: "several-roots", spanId: roots[1].spanId, message: `${roots.length} spans claim to be the root.` });
  for (const s of spans) {
    if (s.end === null) issues.push({ kind: "unended", spanId: s.spanId, message: `${s.name} never ended.` });
    if (s.parentSpanId === null) continue;
    const parent = byId.get(s.parentSpanId);
    if (!parent) {
      issues.push({ kind: "orphan", spanId: s.spanId, message: `${s.name}'s parent span isn't in the trace.` });
      continue;
    }
    const before = s.start < parent.start;
    const after = s.end !== null && parent.end !== null && s.end > parent.end;
    if (before || after) {
      const where = s.resource.host === parent.resource.host ? "" : ` on another host (${s.resource.host})`;
      issues.push({
        kind: "clock-skew",
        spanId: s.spanId,
        message: `${s.name}${where} ${before ? "starts before" : "ends after"} its parent ${parent.name}: clock skew. Trust the parent link, not the timestamps.`,
      });
    }
  }
  return issues;
}

// ---------------------------------------------------------------------------------------------
// Reading a trace

/** Time in a span not covered by any of its children (clipped to the span). */
export function selfTime(span: Span, spans: readonly Span[]): number {
  const end = span.end ?? span.start;
  const parts = childrenOf(spans, span.spanId)
    .map((c) => [Math.max(span.start, c.start), Math.min(end, c.end ?? c.start)] as const)
    .filter(([a, b]) => b > a)
    .sort((a, b) => a[0] - b[0]);
  let covered = 0;
  let reach = span.start;
  for (const [a, b] of parts) {
    if (b <= reach) continue;
    covered += b - Math.max(a, reach);
    reach = b;
  }
  return end - span.start - covered;
}

const overlaps = (a: Span, b: Span) => a.start < (b.end ?? b.start) && b.start < (a.end ?? a.start);

/** Siblings that ran at the same time as this span. */
export function parallelWith(spans: readonly Span[], spanId: string): Span[] {
  const span = spans.find((s) => s.spanId === spanId);
  if (!span) return [];
  return spans.filter((s) => s.spanId !== spanId && s.parentSpanId === span.parentSpanId && overlaps(s, span));
}

/**
 * The chain of spans that decided the total. From the root, walk back from its end: the child that
 * finished last is on the path; then the child that finished last before that one started; and so
 * on, into each child the same way. Speeding up a span off this path doesn't shorten the request.
 */
export function criticalPath(spans: readonly Span[]): string[] {
  const { roots } = buildTree(spans);
  const root = roots[0];
  if (!root) return [];
  const path: string[] = [];
  const walk = (node: SpanNode, until: number) => {
    path.push(node.span.spanId);
    let cursor = Math.min(until, node.span.end ?? node.span.start);
    const used = new Set<string>();
    for (;;) {
      const next = node.children
        .filter((c) => !used.has(c.span.spanId) && (c.span.end ?? c.span.start) <= cursor + 1e-9 && (c.span.end ?? c.span.start) > node.span.start)
        .sort((a, b) => (b.span.end ?? 0) - (a.span.end ?? 0) || a.span.start - b.span.start)[0];
      if (!next) return;
      used.add(next.span.spanId);
      walk(next, next.span.end ?? next.span.start);
      cursor = next.span.start;
    }
  };
  walk(root, root.span.end ?? root.span.start);
  return path;
}

/** The trace's total: from the earliest start to the latest end. */
export function traceBounds(spans: readonly Span[]): { start: number; end: number; total: number } {
  const start = Math.min(...spans.map((s) => s.start));
  const end = Math.max(...spans.map((s) => s.end ?? s.start));
  return { start, end, total: end - start };
}

export interface WaterfallRow {
  span: Span;
  depth: number;
  /** Where the bar starts and how wide it is, as shares of the trace's total (0–1). */
  offset: number;
  width: number;
  durationMs: number;
  selfMs: number;
  critical: boolean;
}

/** One row per span, depth first, children in start order, with bar positions and the critical path. */
export function waterfall(spans: readonly Span[]): { rows: WaterfallRow[]; total: number } {
  if (!spans.length) return { rows: [], total: 0 };
  const { start, total } = traceBounds(spans);
  const critical = new Set(criticalPath(spans));
  const { roots, orphans } = buildTree(spans);
  const rows: WaterfallRow[] = [];
  const add = (node: SpanNode, depth: number) => {
    const s = node.span;
    rows.push({
      span: s,
      depth,
      offset: total ? (s.start - start) / total : 0,
      width: total ? duration(s) / total : 0,
      durationMs: duration(s),
      selfMs: selfTime(s, spans),
      critical: critical.has(s.spanId),
    });
    node.children.forEach((c) => add(c, depth + 1));
  };
  roots.forEach((r) => add(r, 0));
  orphans.forEach((o) => add({ span: o, children: [] }, 0));
  return { rows, total };
}

// ---------------------------------------------------------------------------------------------
// Several traces that should have been one

export type SymptomKind = "separate-trace" | "unlinked-trace" | "linked-trace" | IssueKind;

export interface Symptom {
  kind: SymptomKind;
  traceId: string;
  spanId: string | null;
  message: string;
}

/**
 * Looks at every span collected around one request, from however many traces, and says what is
 * wrong: a second trace whose server span sits under a client call that has no child (the call
 * didn't forward `traceparent`), a second trace with no span link back (a background job that lost
 * its origin), or the problems `validateTrace` finds inside a trace.
 */
export function diagnoseSpans(spans: readonly Span[]): Symptom[] {
  const ids = [...new Set(spans.map((s) => s.traceId))];
  const traces = ids.map((id) => spans.filter((s) => s.traceId === id));
  const firstStart = (t: readonly Span[]) => Math.min(...t.map((s) => s.start));
  const [main, ...others] = [...traces].sort((a, b) => firstStart(a) - firstStart(b));
  const symptoms: Symptom[] = [];
  for (const t of traces) for (const issue of validateTrace(t)) symptoms.push({ ...issue, traceId: t[0].traceId });
  for (const other of others) {
    const root = other.find((s) => s.parentSpanId === null) ?? other[0];
    const linked = other.some((s) => s.links.some((l) => l.traceId === main[0].traceId));
    if (linked) {
      symptoms.push({ kind: "linked-trace", traceId: root.traceId, spanId: root.spanId, message: `${root.name} is its own trace, with a span link back to the request.` });
      continue;
    }
    const caller = main.find(
      (s) => s.kind === "client" && childrenOf(main, s.spanId).length === 0 && s.start <= root.start && (s.end ?? s.start) >= (root.end ?? root.start),
    );
    if (root.kind === "server" && caller) {
      symptoms.push({
        kind: "separate-trace",
        traceId: root.traceId,
        spanId: root.spanId,
        message: `${root.name} (${root.resource.service}) ran inside ${caller.name} but started a new trace: the call didn't forward traceparent.`,
      });
    } else {
      symptoms.push({
        kind: "unlinked-trace",
        traceId: root.traceId,
        spanId: root.spanId,
        message: `${root.name} (${root.resource.service}) is a separate trace with no span link to the request that started it.`,
      });
    }
  }
  return symptoms;
}
