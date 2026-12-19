"use client";

import { ArrowRight } from "lucide-react";
import { AD_HOC_SPANS, MAPPING } from "@/data/topics/ai-observability/conventions";
import { FACTS } from "@/data/facts";
import { backendView, mapSpan, type BackendView } from "@/lib/obs/semconv";
import AnimFrame from "./AnimFrame";
import Stacked from "./Stacked";

const BEFORE = backendView(AD_HOC_SPANS);
const AFTER = backendView(AD_HOC_SPANS.map((s) => mapSpan(s, MAPPING)));
const SERVICES = [...new Set(AD_HOC_SPANS.map((s) => s.service))];
const RENAME = FACTS.genaiSemconv.renames.find((r) => r.what === "attribute")!;
const SHOWN = ["llm.model", "model_name", "ai.model.id", "prompt_tokens", "tokens_in", "fn.name", "bot"];

const CAPTIONS = [
  "Three services, three sets of names. A platform that reads the conventions can't make sense of them.",
  "One transform in the Collector renames them. No service has to change today.",
  "Now the same platform can add up tokens by model, calls by tool and runs by agent.",
  `Names still change: the conventions are in development, so pin a release and read its changelog.`,
];

function Tile({ label, lines, unread }: { label: string; lines: string[]; unread?: boolean }) {
  return (
    <div className="rounded-control border border-line px-3 py-2">
      <p className="text-xs font-semibold text-soft">{label}</p>
      {lines.map((l) => (
        <p key={l} className={`font-mono text-xs wrap-anywhere ${unread ? "line-through" : ""}`}>
          {l}
        </p>
      ))}
      {unread && <p className="text-xs font-semibold">✕ can&apos;t read these names</p>}
    </div>
  );
}

function Dashboard({ view, unread }: { view: BackendView; unread?: boolean }) {
  return (
    <div className="flex flex-col gap-1.5">
      <p className="text-sm font-semibold">A platform&apos;s dashboard</p>
      <Tile label="Tokens by model (in / out)" lines={view.models.map((m) => `${m.model}: ${m.input.toLocaleString("en-US")} / ${m.output.toLocaleString("en-US")}`)} unread={unread} />
      <div className="grid grid-cols-2 gap-1.5">
        <Tile label="Calls by tool" lines={view.tools.length ? view.tools.map((t) => `${t.name}: ${t.calls}`) : ["0 tool calls"]} unread={unread} />
        <Tile label="Runs by agent" lines={view.agents.length ? view.agents.map((a) => `${a.name}: ${a.runs}`) : ["0 agent runs"]} unread={unread} />
      </div>
    </div>
  );
}

export default function SharedNames() {
  return (
    <AnimFrame
      label={`Three services send spans with their own attribute names, and a dashboard shows an unknown model with 0 tokens. A Collector transform renames them to the GenAI conventions, and the dashboard fills in: ${AFTER.models.map((m) => `${m.model} ${m.input} tokens in`).join(", ")}. The conventions are marked as in development; one name, ${RENAME.from}, is now ${RENAME.to}.`}
      caption="The services and their names are made up. What the dashboard can read is computed from the conventional names."
      illustrative
      frames={CAPTIONS.length}
      frameMs={5200}
      staticFrame={2}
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
          <p className="self-start rounded-full border border-dashed border-line-strong px-2.5 py-1 text-xs font-semibold">
            GenAI conventions {FACTS.genaiSemconv.release}: {FACTS.genaiSemconv.status.toLowerCase()}
          </p>
          <Stacked frame={frame}>
            {[
              <div key="before" className="flex flex-col gap-2">
                <ul className="flex flex-col gap-1 text-xs">
                  {SERVICES.map((s) => (
                    <li key={s} className="rounded-control border border-line px-2 py-1">
                      <span className="font-semibold">{s}</span>{" "}
                      <span className="font-mono wrap-anywhere">{[...new Set(AD_HOC_SPANS.filter((x) => x.service === s).flatMap((x) => Object.keys(x.attributes)))].slice(0, 3).join(" · ")}</span>
                    </li>
                  ))}
                </ul>
                <Dashboard view={BEFORE} unread />
              </div>,
              <ul key="rename" className="flex flex-col gap-1 rounded-control border-2 border-ink px-3 py-2 text-xs">
                <li className="font-semibold">Collector: transform</li>
                {SHOWN.map((from) => (
                  <li key={from} className="flex flex-wrap items-center gap-x-1.5 font-mono">
                    <span className="line-through">{from}</span>
                    <ArrowRight aria-hidden className="size-3" />
                    <span className="font-semibold wrap-anywhere">{MAPPING.renames[from]}</span>
                  </li>
                ))}
              </ul>,
              <Dashboard key="after" view={AFTER} />,
              <div key="change" className="flex flex-col gap-2 rounded-control border border-line px-3 py-3 text-sm">
                <p className="font-semibold">One rename in {FACTS.genaiSemconv.release}</p>
                <p className="font-mono text-xs line-through wrap-anywhere">{RENAME.from}</p>
                <p className="font-mono text-xs font-semibold wrap-anywhere">→ {RENAME.to}</p>
                <p className="text-xs text-soft">While a name changes, emit both for a while, or rename in the Collector until every service has moved.</p>
              </div>,
            ]}
          </Stacked>
        </div>
      )}
    </AnimFrame>
  );
}
