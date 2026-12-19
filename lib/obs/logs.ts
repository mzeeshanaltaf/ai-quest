/**
 * Logs (lesson B4): structured records with levels and correlation fields, the free-text line the
 * same event would make, a small query language (field filters, a time range, group by, count),
 * error fingerprints, and redaction before anything is written. Pure.
 */
import { detectPii, redact } from "../evalsec/guardrails";
import type { FieldValue, LogLevel, LogRecord } from "./types";

/** The fields every request and error line carries, in display order. */
export const CORRELATION_FIELDS = ["request_id", "trace_id", "tenant", "user", "route", "model", "prompt_version"] as const;

export const LEVELS: readonly LogLevel[] = ["debug", "info", "warn", "error"];

/** `HH:MM:SS` for a time in ms since midnight. */
export function clock(ms: number, withMs = false): string {
  const s = Math.floor(ms / 1000);
  const parts = [Math.floor(s / 3600), Math.floor((s % 3600) / 60), s % 60].map((n) => String(n).padStart(2, "0")).join(":");
  return withMs ? `${parts}.${String(Math.floor(ms % 1000)).padStart(3, "0")}` : parts;
}

/** The record as one JSON line: what a structured logger writes. */
export const toJson = (r: LogRecord, date = "2026-11-23") =>
  JSON.stringify({ time: `${date}T${clock(r.time, true)}Z`, level: r.level, message: r.message, ...r.fields });

/**
 * The same event as a free-text line, the way an unstructured `print` would write it: the facts are
 * in there, but only a person can read them out.
 */
export function toLine(r: LogRecord): string {
  const f = r.fields;
  const who = f.tenant ? ` for ${f.tenant}` : "";
  const took = typeof f.duration_ms === "number" ? ` after ${(f.duration_ms / 1000).toFixed(1)}s` : "";
  return `${clock(r.time)} ${r.level.toUpperCase()} ${r.message}${who}${took}`;
}

// ---------------------------------------------------------------------------------------------
// Writing: redaction first

/** Field names whose values are credentials: never written. */
const SECRET_KEY = /(api[_-]?key|authorization|password|secret|token)$/i;
/** Values that look like a provider API key. */
const SECRET_VALUE = /\b(?:sk|pk|key)[-_][A-Za-z0-9_-]{12,}\b/;

/** `api_key`, `authorization`, `access_token`… but not `input_tokens`. */
export const isSecretField = (key: string) => SECRET_KEY.test(key);

/**
 * What actually reaches the log store: personal data in the message and in string fields masked
 * (card numbers only when they pass the Luhn check, so order IDs stay), credential fields dropped,
 * and key-shaped values replaced.
 */
export function redactRecord(r: LogRecord): LogRecord {
  const fields: Record<string, FieldValue> = {};
  for (const [k, v] of Object.entries(r.fields)) {
    if (isSecretField(k)) continue;
    fields[k] = typeof v === "string" ? redact(v).replace(SECRET_VALUE, "[secret]") : v;
  }
  return { ...r, message: redact(r.message).replace(SECRET_VALUE, "[secret]"), fields };
}

/** An append-only sink that redacts before it writes. */
export function createLog() {
  const records: LogRecord[] = [];
  return {
    write: (r: LogRecord) => {
      records.push(redactRecord(r));
    },
    records: () => records as readonly LogRecord[],
  };
}

// ---------------------------------------------------------------------------------------------
// Checking a line before it ships

export type LineProblem = "free-text" | "no-request-id" | "secret" | "personal-data" | "none";

export const LINE_PROBLEM_LABEL: Record<LineProblem, string> = {
  "free-text": "Free text: you can't filter it by tenant",
  "no-request-id": "No request ID: it can't be joined to the ticket or the trace",
  secret: "A provider API key in the line",
  "personal-data": "A customer's card number in the logged message",
  none: "Nothing wrong",
};

/** A line as a logger would emit it: either structured, or just text. */
export type EmittedLine = { kind: "structured"; record: LogRecord } | { kind: "text"; text: string };

/** The most serious problem with a line, worst first: a secret, then personal data, then the shape. */
export function lintLine(line: EmittedLine): LineProblem {
  const texts = line.kind === "text" ? [line.text] : [line.record.message, ...Object.values(line.record.fields).filter((v): v is string => typeof v === "string")];
  const keys = line.kind === "structured" ? Object.keys(line.record.fields) : [];
  if (keys.some(isSecretField) || texts.some((t) => SECRET_VALUE.test(t))) return "secret";
  if (texts.some((t) => detectPii(t).some((p) => p.kind === "card"))) return "personal-data";
  if (line.kind === "text") return "free-text";
  if (!line.record.fields.request_id) return "no-request-id";
  return "none";
}

// ---------------------------------------------------------------------------------------------
// Querying

export interface LogQuery {
  /** Every field must equal its value. */
  where?: Readonly<Record<string, FieldValue>>;
  level?: LogLevel;
  /** Milliseconds since midnight, inclusive start and exclusive end. */
  from?: number;
  to?: number;
  groupBy?: string;
}

export interface Group {
  key: string;
  count: number;
  /** The first record in the group, to show what it looks like. */
  sample: LogRecord;
}

export interface QueryResult {
  rows: LogRecord[];
  count: number;
  /** With `groupBy`: largest group first, ties by key. */
  groups: Group[];
}

/** The value a record has for a field, `fingerprint` included. */
export const fieldOf = (r: LogRecord, field: string): FieldValue =>
  field === "level" ? r.level : field === "message" ? r.message : field === "fingerprint" ? fingerprint(r) : (r.fields[field] ?? null);

export function runQuery(records: readonly LogRecord[], q: LogQuery): QueryResult {
  const rows = records.filter(
    (r) =>
      (q.level === undefined || r.level === q.level) &&
      (q.from === undefined || r.time >= q.from) &&
      (q.to === undefined || r.time < q.to) &&
      Object.entries(q.where ?? {}).every(([k, v]) => fieldOf(r, k) === v),
  );
  return { rows, count: rows.length, groups: q.groupBy ? groupBy(rows, q.groupBy) : [] };
}

export function groupBy(records: readonly LogRecord[], field: string): Group[] {
  const map = new Map<string, Group>();
  for (const r of records) {
    const key = String(fieldOf(r, field));
    const g = map.get(key);
    if (g) g.count++;
    else map.set(key, { key, count: 1, sample: r });
  }
  return [...map.values()].sort((a, b) => b.count - a.count || (a.key < b.key ? -1 : 1));
}

// ---------------------------------------------------------------------------------------------
// Fingerprints

/** A message with the parts that change from one occurrence to the next replaced by placeholders. */
export function normaliseMessage(message: string): string {
  return message
    .replace(/[\w.+-]+@[\w-]+(?:\.[\w-]+)+/g, "<email>")
    .replace(/\breq_[0-9a-z]+\b/gi, "<request>")
    .replace(/\b[0-9a-f]{16,32}\b/gi, "<id>")
    .replace(/\b[A-Z]-\d{4,}\b/g, "<id>")
    .replace(/\b[a-z]+-\d+\b/gi, "<id>")
    .replace(/\d+(?:\.\d+)?/g, "<n>");
}

/** The error's type plus its normalised message: two timeouts that differ only in an ID share one. */
export function fingerprint(r: LogRecord): string {
  const type = typeof r.fields.error_type === "string" ? r.fields.error_type : r.level;
  return `${type}: ${normaliseMessage(r.message)}`;
}

/** Errors grouped by fingerprint, largest first. */
export const errorGroups = (records: readonly LogRecord[]) => groupBy(
  records.filter((r) => r.level === "error"),
  "fingerprint",
);
