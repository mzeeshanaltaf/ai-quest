/**
 * The shapes of the observability engine (docs/curriculum/ai-observability.md, "The observability
 * engine"). The traffic is simulated; the telemetry is real: requests run through the earlier
 * engines and these records are what `lib/obs/` makes of them. Time is milliseconds since midnight
 * of the simulated traffic day: nothing here reads the real clock.
 */

/** Shown wherever simulated traffic is on screen. */
export const SIMULATED_TRAFFIC_LABEL =
  "Simulated traffic: requests, replies, timings and prices are generated from a seed. The traces, metrics, logs, alerts and checks are computed.";

export type AttrValue = string | number | boolean | readonly string[] | readonly number[];
export type Attributes = Readonly<Record<string, AttrValue>>;

/** The OpenTelemetry span kinds. */
export type SpanKind = "server" | "client" | "internal" | "producer" | "consumer";

/** `unset` is a span that ended without anyone saying it failed: the usual case. */
export type SpanStatus = "unset" | "ok" | "error";

/** A timestamped note inside a span, such as "first token received" or an exception. */
export interface SpanEvent {
  name: string;
  time: number;
  attributes?: Attributes;
}

/** A pointer to a span in another trace, such as the request that queued a background job. */
export interface SpanLink {
  traceId: string;
  spanId: string;
  attributes?: Attributes;
}

/** Who produced the telemetry: the service and where it ran. */
export interface Resource {
  service: string;
  host: string;
}

export interface Span {
  traceId: string;
  spanId: string;
  /** `null` for a root span. */
  parentSpanId: string | null;
  name: string;
  kind: SpanKind;
  /** Milliseconds since the traffic day's midnight. */
  start: number;
  /** `null` for a span that never ended (a crash, a lost export). */
  end: number | null;
  status: SpanStatus;
  /** Why it failed, when it did. */
  statusMessage?: string;
  attributes: Attributes;
  events: readonly SpanEvent[];
  links: readonly SpanLink[];
  resource: Resource;
}

export interface Trace {
  traceId: string;
  spans: readonly Span[];
}

export type LogLevel = "debug" | "info" | "warn" | "error";

export type FieldValue = string | number | boolean | null;

/** One structured log record: a message plus fixed, searchable fields. */
export interface LogRecord {
  time: number;
  level: LogLevel;
  message: string;
  fields: Readonly<Record<string, FieldValue>>;
}

/** One reading of a metric (Phase 22). */
export interface MetricPoint {
  name: string;
  time: number;
  value: number;
  attributes: Attributes;
  /** A trace that explains this point, for a chart that opens a trace. */
  exemplarTraceId?: string;
}

/** Counts per explicit bucket (Phase 22). `bounds[i]` is bucket i's upper edge; the last bucket is open. */
export interface Histogram {
  name: string;
  bounds: readonly number[];
  counts: readonly number[];
  sum: number;
  count: number;
}

/** One complete tool-call record (Phase 23). */
export interface ToolLogRecord {
  time: number;
  traceId: string;
  runId: string;
  agent: string;
  actingUser: string;
  tool: string;
  args: Readonly<Record<string, FieldValue>>;
  ok: boolean;
  result: string;
  durationMs: number;
  idempotencyKey?: string;
  approval?: string;
}

/** One entry of an append-only audit log (Phase 23). */
export interface AuditEntry {
  seq: number;
  time: number;
  actor: string;
  onBehalfOf?: string;
  action: string;
  target: string;
  policyVersion?: string;
  prevHash: string;
  hash: string;
}

/** A labelled incident on the traffic day: what happened, when, and to which slice. */
export interface Incident {
  id: string;
  title: string;
  from: number;
  to: number;
  /** The slice it touches, for example `{ tenant: "t-bikes" }`. */
  slice: Readonly<Record<string, string>>;
}
