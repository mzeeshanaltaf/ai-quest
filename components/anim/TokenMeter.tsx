"use client";

import { Coins, Siren, TriangleAlert } from "lucide-react";
import { dayUsage } from "@/data/topics/ai-observability/incidents";
import { at, DAY, trafficDay } from "@/data/topics/ai-observability/traffic";
import { MODELS, type ModelId } from "@/lib/appeng/modelRouter";
import { rowUsd, spendBy, totals, type UsageRow } from "@/lib/obs/spend";
import { SIMULATED_TRAFFIC_LABEL } from "@/lib/obs/types";
import AnimFrame from "./AnimFrame";
import Stacked from "./Stacked";

const money = (n: number) => `$${n < 0.1 ? n.toFixed(4) : n.toFixed(2)}`;
const count = (n: number) => Math.round(n).toLocaleString("en-US");

const usage = dayUsage();
const rowsIn = (from: number, to: number, keep: (r: UsageRow) => boolean = () => true) => usage.filter((r) => r.time >= from && r.time < to && keep(r));

/** An ordinary question: none of the day's incidents touches it. */
const ONE = trafficDay().requests.find((r) => r.feature === "knowledge" && r.status === 200 && r.incidents.length === 0 && r.at >= at(9))!;
const PRICE = MODELS[ONE.model as ModelId];
const CHIPS = [
  { label: "input", tokens: ONE.inputTokens - ONE.cachedTokens, usd: rowUsd({ model: PRICE.id, input: ONE.inputTokens - ONE.cachedTokens, cached: 0, output: 0 }) },
  { label: "cached input", tokens: ONE.cachedTokens, usd: rowUsd({ model: PRICE.id, input: ONE.cachedTokens, cached: ONE.cachedTokens, output: 0 }) },
  { label: "output", tokens: ONE.outputTokens, usd: rowUsd({ model: PRICE.id, input: 0, cached: 0, output: ONE.outputTokens }) },
];
const TOTAL = CHIPS.reduce((s, c) => s + c.usd, 0);
const BY_FEATURE = spendBy(rowsIn(0, DAY.incidents.promptChange.at), "feature");

const reply = (r: UsageRow) => r.feature === "reply";
const BEFORE = totals(rowsIn(at(12), at(13), reply));
const AFTER = totals(rowsIn(at(13), at(14), reply));
const bikes = (r: UsageRow) => r.tenant === DAY.incidents.loop.tenant;
/** The bike shop's spend in the loop's hour against its usual hour earlier in the day. */
const USUAL = totals(rowsIn(at(8), at(14), bikes)).usd / 6;
const LOOPING = totals(rowsIn(at(14), at(15), bikes));

const CAPTIONS = [
  "One model call: its token counts, priced, make its cost. Cached input costs a tenth.",
  "Added up by feature, those costs are the day's bill, known long before the invoice.",
  `13:00: reply prompt v8 ships. Output per call is ${(AFTER.outputPerCall / BEFORE.outputPerCall).toFixed(1)}× what it was, and nobody decided the cost should rise.`,
  `14:30: a t-bikes script loops. Its hour costs ${(LOOPING.usd / USUAL).toFixed(1)}× its usual, and a per-tenant alert fires.`,
];

function Bars({ rows }: { rows: [string, number, string?][] }) {
  const max = Math.max(...rows.map((r) => r[1]));
  return (
    <div className="flex flex-col gap-2">
      {rows.map(([label, value, note]) => (
        <div key={label} className="text-xs">
          <p className="flex justify-between gap-2">
            <span className="font-semibold">{label}</span>
            <span className="font-mono">{money(value)}</span>
          </p>
          <span className="mt-0.5 block h-4 rounded-sm bg-brand" style={{ width: `${Math.max(2, (value / max) * 100)}%` }} />
          {note && <p className="mt-0.5 text-soft">{note}</p>}
        </div>
      ))}
    </div>
  );
}

export default function TokenMeter() {
  return (
    <AnimFrame
      label={`A model call's ${count(ONE.inputTokens)} input tokens, ${count(ONE.cachedTokens)} of them cached, and ${ONE.outputTokens} output tokens are priced at ${money(TOTAL)}. Costs add up by feature. When reply prompt v8 ships, output per call more than doubles; when a t-bikes script loops, that tenant's hourly spend is ${(LOOPING.usd / USUAL).toFixed(1)} times its usual and an alert fires.`}
      caption={`${SIMULATED_TRAFFIC_LABEL} Prices are Illustrative.`}
      illustrative
      frames={CAPTIONS.length}
      frameMs={5200}
      staticFrame={3}
    >
      {(frame) => (
        <div className="flex flex-col gap-2.5">
          <Stacked frame={frame}>
            {CAPTIONS.map((c) => (
              <p key={c} className="text-sm font-semibold">
                {c}
              </p>
            ))}
          </Stacked>
          <Stacked frame={frame}>
            {[
              <div key="call" className="flex flex-col gap-1.5">
                <p className="font-mono text-xs">
                  chat {ONE.model} · {ONE.feature} · {ONE.tenant}
                </p>
                {CHIPS.map((c) => (
                  <p key={c.label} className="flex flex-wrap justify-between gap-x-2 rounded-control border border-line px-3 py-1.5 text-sm">
                    <span className="font-semibold">{c.label}</span>
                    <span className="font-mono text-xs">
                      {count(c.tokens)} tokens · {money(c.usd)}
                    </span>
                  </p>
                ))}
                <p className="flex items-center gap-1.5 text-sm font-semibold">
                  <Coins aria-hidden className="size-4" /> {money(TOTAL)} for the call
                </p>
              </div>,
              <Bars key="features" rows={BY_FEATURE.map((f) => [f.key, f.totals.usd, `${count(f.totals.requests)} requests until 13:00`])} />,
              <div key="prompt" className="flex flex-col gap-2">
                <Bars rows={[["reply, cost per request, 12:00 to 13:00", BEFORE.perRequest], ["reply, cost per request, 13:00 to 14:00", AFTER.perRequest, `output per call: ${count(BEFORE.outputPerCall)} → ${count(AFTER.outputPerCall)} tokens`]]} />
                <p className="flex items-center gap-1.5 text-sm font-semibold">
                  <TriangleAlert aria-hidden className="size-4" /> {(AFTER.perRequest / BEFORE.perRequest).toFixed(1)}× baseline cost per request
                </p>
              </div>,
              <div key="loop" className="flex flex-col gap-2">
                <Bars rows={[["t-bikes, a usual hour", USUAL], ["t-bikes, 14:00 to 15:00", LOOPING.usd, `${count(LOOPING.requests)} requests in the hour`]]} />
                <p className="flex items-center gap-1.5 text-sm font-semibold">
                  <Siren aria-hidden className="size-4" /> Alert: t-bikes is spending {(LOOPING.usd / USUAL).toFixed(1)}× its usual
                </p>
              </div>,
            ]}
          </Stacked>
        </div>
      )}
    </AnimFrame>
  );
}
