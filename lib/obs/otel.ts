/**
 * An in-memory pipeline shaped like OpenTelemetry's (lesson I8): a tracer provider with a resource,
 * samplers, span processors and OTLP-shaped export on the service side, and a Collector that redacts,
 * filters and tail-samples before handing spans to backends. Nothing is sent anywhere. It models the
 * ideas, not the real SDK: the lesson's code samples use OpenTelemetry's own API.
 */
import { redact } from "../evalsec/guardrails";
import { renameAttributes } from "./semconv";
import type { IdGenerator } from "./trace";
import type { Attributes, AttrValue, Span, SpanKind, SpanStatus } from "./types";

// ---------------------------------------------------------------------------------------------
// Sampling

export type Sampler =
  | { type: "always-on" }
  /** Keep this share of traces, decided from the trace ID. */
  | { type: "trace-id-ratio"; ratio: number }
  /** Follow the caller's decision; `root` decides for a trace that starts here. */
  | { type: "parent-based"; root: Sampler };

/** The last 13 hex digits of a trace ID as a number in [0, 1): the same in every service. */
export const traceIdPosition = (traceId: string) => parseInt(traceId.slice(-13), 16) / 16 ** 13;

export function shouldSample(sampler: Sampler, traceId: string, parentSampled?: boolean): boolean {
  switch (sampler.type) {
    case "always-on":
      return true;
    case "trace-id-ratio":
      return traceIdPosition(traceId) < sampler.ratio;
    case "parent-based":
      return parentSampled ?? shouldSample(sampler.root, traceId);
  }
}

// ---------------------------------------------------------------------------------------------
// Processors and the tracer

export interface Exporter {
  export: (spans: readonly Span[]) => void;
}

export interface SpanProcessor {
  onEnd: (span: Span) => void;
  flush: () => void;
  readonly dropped: number;
}

/** Exports each span as it ends, on the request's own time. */
export function simpleProcessor(exporter: Exporter): SpanProcessor {
  return { onEnd: (span) => exporter.export([span]), flush: () => {}, dropped: 0 };
}

/**
 * Queues spans and exports them in batches. The queue is bounded: when the backend can't keep up,
 * spans are dropped and counted, so telemetry never slows or breaks the request.
 */
export function batchProcessor(exporter: Exporter, { maxQueue, maxBatch }: { maxQueue: number; maxBatch: number }): SpanProcessor {
  const queue: Span[] = [];
  let dropped = 0;
  return {
    onEnd: (span) => {
      if (queue.length >= maxQueue) dropped += 1;
      else queue.push(span);
    },
    flush: () => {
      while (queue.length) exporter.export(queue.splice(0, maxBatch));
    },
    get dropped() {
      return dropped;
    },
  };
}

export interface ResourceAttributes {
  "service.name": string;
  "service.version": string;
  "deployment.environment.name": string;
}

export interface ActiveSpan {
  readonly traceId: string;
  readonly spanId: string;
  readonly sampled: boolean;
  setAttribute: (key: string, value: AttrValue) => void;
  setStatus: (status: SpanStatus, message?: string) => void;
  end: (time: number) => void;
}

export function createTracerProvider(options: { resource: ResourceAttributes; host: string; sampler: Sampler; processor: SpanProcessor; ids: IdGenerator }) {
  const { resource, host, sampler, processor, ids } = options;
  return {
    resource,
    startSpan(name: string, start: number, { parent, kind = "internal", attributes = {} }: { parent?: ActiveSpan; kind?: SpanKind; attributes?: Attributes } = {}): ActiveSpan {
      const traceId = parent?.traceId ?? ids.traceId();
      const spanId = ids.spanId();
      const sampled = shouldSample(sampler, traceId, parent?.sampled);
      const attrs: Record<string, AttrValue> = { ...attributes };
      let status: SpanStatus = "unset";
      let message: string | undefined;
      return {
        traceId,
        spanId,
        sampled,
        setAttribute: (key, value) => {
          attrs[key] = value;
        },
        setStatus: (s, m) => {
          status = s;
          message = m;
        },
        end: (time) => {
          if (!sampled) return;
          processor.onEnd({ traceId, spanId, parentSpanId: parent?.spanId ?? null, name, kind, start, end: time, status, ...(message ? { statusMessage: message } : {}), attributes: attrs, events: [], links: [], resource: { service: resource["service.name"], host } });
        },
      };
    },
  };
}

// ---------------------------------------------------------------------------------------------
// OTLP

const KIND_NUMBER: Record<SpanKind, number> = { internal: 1, server: 2, client: 3, producer: 4, consumer: 5 };
const STATUS_NUMBER: Record<SpanStatus, number> = { unset: 0, ok: 1, error: 2 };

type AnyValue = { stringValue: string } | { intValue: string } | { doubleValue: number } | { boolValue: boolean } | { arrayValue: { values: AnyValue[] } };

function anyValue(value: AttrValue | string | number | boolean): AnyValue {
  if (Array.isArray(value)) return { arrayValue: { values: value.map((v) => anyValue(v as string | number)) } };
  if (typeof value === "string") return { stringValue: value };
  if (typeof value === "boolean") return { boolValue: value };
  return Number.isInteger(value) ? { intValue: String(value) } : { doubleValue: value as number };
}

const keyValues = (attributes: Readonly<Record<string, AttrValue>>) => Object.entries(attributes).map(([key, value]) => ({ key, value: anyValue(value) }));

/** The request body an exporter would send, in the shape of OTLP's JSON encoding. */
export function toOtlp(spans: readonly Span[], resource: ResourceAttributes, dayStartNanos = BigInt(0)) {
  const nanos = (ms: number) => String(dayStartNanos + BigInt(Math.round(ms)) * BigInt(1_000_000));
  return {
    resourceSpans: [
      {
        resource: { attributes: keyValues({ ...resource }) },
        scopeSpans: [
          {
            scope: { name: "acme.assist" },
            spans: spans.map((s) => ({
              traceId: s.traceId,
              spanId: s.spanId,
              ...(s.parentSpanId ? { parentSpanId: s.parentSpanId } : {}),
              name: s.name,
              kind: KIND_NUMBER[s.kind],
              startTimeUnixNano: nanos(s.start),
              endTimeUnixNano: nanos(s.end ?? s.start),
              attributes: keyValues(s.attributes),
              status: { code: STATUS_NUMBER[s.status], ...(s.statusMessage ? { message: s.statusMessage } : {}) },
            })),
          },
        ],
      },
    ],
  };
}

// ---------------------------------------------------------------------------------------------
// The Collector

export type TailPolicy =
  | { type: "status-error" }
  | { type: "latency"; thresholdMs: number }
  /** A number on the root span over a minimum, such as the time to first token. */
  | { type: "numeric-attribute"; key: string; min: number }
  | { type: "probabilistic"; percent: number }
  | { type: "attribute"; key: string; values: readonly string[] };

/** What a tail sampler needs to know about a finished trace. */
export interface TraceFacts {
  traceId: string;
  spans: number;
  durationMs: number;
  hasError: boolean;
  /** The root span's attributes. */
  attributes: Readonly<Record<string, AttrValue>>;
}

export function traceFacts(spans: readonly Span[]): TraceFacts {
  const root = spans.find((s) => s.parentSpanId === null) ?? spans[0];
  const start = Math.min(...spans.map((s) => s.start));
  const end = Math.max(...spans.map((s) => s.end ?? s.start));
  return { traceId: root.traceId, spans: spans.length, durationMs: end - start, hasError: spans.some((s) => s.status === "error"), attributes: root.attributes };
}

/** A trace is kept when any policy says so: the policies are alternatives. */
export function tailKeeps(policies: readonly TailPolicy[], trace: TraceFacts): boolean {
  return policies.some((p) => {
    switch (p.type) {
      case "status-error":
        return trace.hasError;
      case "latency":
        return trace.durationMs >= p.thresholdMs;
      case "numeric-attribute":
        return Number(trace.attributes[p.key] ?? -1) >= p.min;
      case "probabilistic":
        return traceIdPosition(trace.traceId) < p.percent / 100;
      case "attribute":
        return p.values.includes(String(trace.attributes[p.key]));
    }
  });
}

export interface CollectorConfig {
  /** A service's own attribute names to the conventional ones, applied before anything else reads them. */
  rename?: Readonly<Record<string, string>>;
  /** Attribute keys removed from every span. */
  deleteKeys: readonly string[];
  /** Attribute keys whose personal data is masked. */
  redactKeys: readonly string[];
  /** Spans with these names are dropped before anything else (health checks). */
  dropNames: readonly string[];
  /** `null` keeps every trace. */
  tail: readonly TailPolicy[] | null;
}

export interface Collected {
  spans: Span[];
  /** Spans thrown away by the filter and by tail sampling. */
  filtered: number;
  unsampled: number;
  redacted: number;
}

/** Receive, process, export: what reaches the backends from these traces. */
export function collect(traces: readonly (readonly Span[])[], config: CollectorConfig): Collected {
  const out: Collected = { spans: [], filtered: 0, unsampled: 0, redacted: 0 };
  for (const trace of traces) {
    const kept = trace.filter((s) => !config.dropNames.includes(s.name));
    out.filtered += trace.length - kept.length;
    if (!kept.length) continue;
    if (config.tail && !tailKeeps(config.tail, traceFacts(kept))) {
      out.unsampled += kept.length;
      continue;
    }
    for (const span of kept) {
      const attributes: Record<string, AttrValue> = {};
      for (const [key, value] of Object.entries(renameAttributes(span.attributes, config.rename ?? {}))) {
        if (config.deleteKeys.includes(key)) {
          out.redacted += 1;
          continue;
        }
        if (config.redactKeys.includes(key) && typeof value === "string" && redact(value) !== value) {
          out.redacted += 1;
          attributes[key] = redact(value);
        } else attributes[key] = value;
      }
      out.spans.push({ ...span, attributes: attributes as Attributes });
    }
  }
  return out;
}

/** What storing one span costs (Illustrative). */
export const USD_PER_STORED_SPAN = 0.00002;
export const storedUsd = (spans: number) => spans * USD_PER_STORED_SPAN;
