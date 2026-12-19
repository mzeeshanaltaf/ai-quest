/**
 * One row of a trace waterfall, shared by the observability animations and games: the span's name
 * (indented by depth) with its duration on one line, and its bar on the timeline below, so it stays
 * readable on a 360px phone. An error carries an icon and the word "error"; a span on the critical
 * path carries a label. Colour is never the only signal.
 */
import { AlertTriangle, Route } from "lucide-react";
import type { WaterfallRow } from "@/lib/obs/trace";

export function formatMs(ms: number): string {
  if (ms >= 10_000) return `${(ms / 1000).toFixed(0)} s`;
  if (ms >= 1000) return `${(ms / 1000).toFixed(1)} s`;
  return `${Math.round(ms)} ms`;
}

const indent = (depth: number) => Math.min(depth, 5) * 10;

export function SpanBar({
  row,
  showCritical = false,
  showSelf = false,
  reserveCritical = false,
}: {
  row: WaterfallRow;
  showCritical?: boolean;
  showSelf?: boolean;
  /** Keep the label's line even while it is hidden, so an animation's height doesn't change. */
  reserveCritical?: boolean;
}) {
  const error = row.span.status === "error";
  const critical = showCritical && row.critical;
  return (
    <span className="flex w-full min-w-0 flex-col gap-1 text-left">
      <span className="flex min-w-0 flex-wrap items-center gap-x-1.5 text-sm" style={{ paddingLeft: indent(row.depth) }}>
        {error && (
          <span className="inline-flex items-center gap-0.5 font-semibold text-[#a5262f]">
            <AlertTriangle aria-hidden className="size-3.5" /> error
          </span>
        )}
        <span className="min-w-0 font-mono wrap-anywhere">{row.span.name}</span>
        {row.span.resource.service !== "acme-assist-api" && <span className="text-xs text-soft">({row.span.resource.service})</span>}
        <span className="ml-auto shrink-0 text-xs text-soft">
          {formatMs(row.durationMs)}
          {showSelf && ` · self ${formatMs(row.selfMs)}`}
        </span>
      </span>
      <span className="relative block h-2.5 rounded-full bg-mist" style={{ marginLeft: indent(row.depth) }}>
        <span
          className={`absolute inset-y-0 rounded-full ${error ? "bg-[#e0606a]" : critical ? "bg-brand-dark" : "bg-line-strong"} ${critical ? "outline-2 outline-offset-1 outline-ink" : ""}`}
          style={{ left: `${row.offset * 100}%`, width: `max(4px, ${row.width * 100}%)` }}
        />
      </span>
      {(critical || (reserveCritical && row.critical)) && (
        <span className={`inline-flex items-center gap-1 text-xs font-semibold ${critical ? "" : "invisible"}`} style={{ paddingLeft: indent(row.depth) }}>
          <Route aria-hidden className="size-3.5" /> critical path
        </span>
      )}
    </span>
  );
}

/** The attributes of one span as a small table. */
export function AttributeList({ attributes, max = 8 }: { attributes: Readonly<Record<string, unknown>>; max?: number }) {
  const entries = Object.entries(attributes).slice(0, max);
  return (
    <dl className="flex flex-col gap-1 text-xs">
      {entries.map(([k, v]) => (
        <div key={k} className="flex flex-wrap gap-x-2">
          <dt className="font-mono text-soft wrap-anywhere">{k}</dt>
          <dd className="min-w-0 font-mono wrap-anywhere">{Array.isArray(v) ? `[${v.join(", ")}]` : String(v)}</dd>
        </div>
      ))}
    </dl>
  );
}
