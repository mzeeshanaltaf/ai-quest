"use client";

import { Layers, Link2, Search, ShieldCheck } from "lucide-react";
import { ticketById } from "@/data/topics/ai-observability/tickets";
import { at, trafficDay } from "@/data/topics/ai-observability/traffic";
import {
  clock,
  errorGroups,
  redactRecord,
  runQuery,
  toLine,
} from "@/lib/obs/logs";
import { traceOf } from "@/lib/obs/traffic";
import { SIMULATED_TRAFFIC_LABEL } from "@/lib/obs/types";
import AnimFrame from "./AnimFrame";

const DAY = trafficDay();
const TICKET = ticketById("TK-1043");
const AROUND = DAY.logs
  .filter((l) => l.time >= at(14, 32, 20) && l.time < at(14, 32, 50))
  .slice(0, 8);
const FILTER = {
  tenant: "t-bikes",
  route: "/v1/ops",
  error_type: "rate_limited",
} as const;
const FILTERED = runQuery(DAY.logs, {
  where: FILTER,
  from: at(14, 32),
  to: at(14, 33),
});
const MATCH = FILTERED.rows.find(
  (r) => r.fields.request_id === TICKET.requestId,
)!;
const SHOWN = [MATCH, ...FILTERED.rows.filter((r) => r !== MATCH)]
  .slice(0, 3)
  .sort((a, b) => a.time - b.time);
const TRACE = traceOf(DAY, TICKET.requestId);
const GROUP = errorGroups(DAY.logs)[0];
const PRIVATE = redactRecord({
  time: at(14, 32, 30),
  level: "info",
  message: "order-status request completed",
  fields: {
    request_id: "req_7f3k2m9q1x0a",
    tenant: "t-books",
    customer_email: "sam.k@mail.example",
    status: 200,
  },
});

const CAPTIONS = [
  "Free-text lines scroll past. Searching them for one customer's problem means reading every one.",
  `The same events as structured rows. Filter tenant = t-bikes, route = /v1/ops, error_type = rate_limited: ${FILTERED.count} rows in that minute.`,
  `One row's request ID matches the support ticket (${TICKET.id}). It opens the request's trace.`,
  `${GROUP.count} identical provider timeouts, grouped by fingerprint into one problem with a count.`,
  "Personal data is redacted before the line is written.",
];

export default function LogTrail() {
  return (
    <AnimFrame
      label={`Free-text log lines are hard to search. The same events as structured rows are filtered by tenant, route and error type to ${FILTERED.count} rows; one row's request ID matches support ticket ${TICKET.id} and links to its trace. Then ${GROUP.count} provider timeout errors collapse into one group with a count, and a row shows a customer's email address redacted.`}
      caption={SIMULATED_TRAFFIC_LABEL}
      illustrative
      frames={CAPTIONS.length}
      frameMs={4600}
      staticFrame={2}
    >
      {(frame) => (
        <div className="flex flex-col gap-2.5 text-sm">
          <p className="min-h-12 font-semibold">{CAPTIONS[frame]}</p>
          <div className="min-h-96">
            {frame === 0 && (
              <div className="flex flex-col gap-1">
                <p className="flex items-center gap-1.5 rounded-control border border-line px-2 py-1 text-xs text-soft">
                  <Search aria-hidden className="size-3.5" /> search: “bike shop
                  order failed”
                  <span className="ml-auto font-semibold">0 matches</span>
                </p>
                <ul className="flex flex-col gap-0.5 rounded-control bg-ink p-2 font-mono text-xs text-white">
                  {AROUND.map((l, i) => (
                    <li key={i} className="wrap-anywhere">
                      {toLine(l)}
                    </li>
                  ))}
                </ul>
              </div>
            )}
            {(frame === 1 || frame === 2) && (
              <div className="flex flex-col gap-1.5">
                <p className="flex flex-wrap gap-1.5">
                  {Object.entries(FILTER).map(([k, v]) => (
                    <span
                      key={k}
                      className="rounded-full border-2 border-ink px-2 py-0.5 font-mono text-xs"
                    >
                      {k} = {v}
                    </span>
                  ))}
                </p>
                <ul className="flex flex-col gap-1">
                  {SHOWN.map((r) => {
                    const match = r === MATCH && frame === 2;
                    return (
                      <li
                        key={String(r.fields.request_id)}
                        className={`rounded-control border px-2 py-1 font-mono text-xs ${match ? "border-2 border-ink bg-brand-light" : "border-line"}`}
                      >
                        <span className="wrap-anywhere">
                          {clock(r.time)} {r.level} status=
                          {String(r.fields.status)} request_id=
                          {String(r.fields.request_id)}
                        </span>
                        {match && (
                          <span className="mt-0.5 flex items-center gap-1 font-sans font-semibold">
                            <Link2 aria-hidden className="size-3.5" /> matches{" "}
                            {TICKET.id} · trace{" "}
                            {String(r.fields.trace_id).slice(0, 12)}… (
                            {TRACE.length} span{TRACE.length === 1 ? "" : "s"}:{" "}
                            {TRACE.map((s) => s.name).join(", ")})
                          </span>
                        )}
                      </li>
                    );
                  })}
                </ul>
                <p className="text-xs text-soft">
                  {SHOWN.length} of {FILTERED.count} rows shown.
                </p>
              </div>
            )}
            {frame === 3 && (
              <div className="flex items-start gap-2 rounded-control border-2 border-ink px-3 py-2">
                <Layers aria-hidden className="mt-0.5 size-4 shrink-0" />
                <span>
                  <span className="font-semibold">{GROUP.count} ×</span>{" "}
                  <span className="font-mono text-xs wrap-anywhere">
                    {GROUP.key}
                  </span>
                </span>
              </div>
            )}
            {frame === 4 && (
              <p className="flex items-start gap-2 rounded-control border border-line px-3 py-2 font-mono text-xs">
                <ShieldCheck aria-hidden className="mt-0.5 size-4 shrink-0" />
                <span className="wrap-anywhere">
                  {JSON.stringify({
                    message: PRIVATE.message,
                    ...PRIVATE.fields,
                  })}
                </span>
              </p>
            )}
          </div>
        </div>
      )}
    </AnimFrame>
  );
}
