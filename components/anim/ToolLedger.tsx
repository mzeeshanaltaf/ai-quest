"use client";

import { Check, Lock, Rewind, X } from "lucide-react";
import { stamp, toolLog, tryFix, wrongRefundRequest } from "@/data/topics/ai-observability/toolRuns";
import { SIMULATED_LABEL } from "@/lib/agents/types";
import type { ToolLogRecord } from "@/lib/obs/toolLog";
import AnimFrame from "./AnimFrame";
import Stacked from "./Stacked";

const log = toolLog();
const blocked = log.find((r) => r.outcome === "blocked")!;
const wrong = log.filter((r) => r.runId === wrongRefundRequest().id);
const ROWS: readonly ToolLogRecord[] = [...log.filter((r) => r.runId === blocked.runId).slice(0, 2), ...wrong];
const REPLAY = tryFix(null)[0];
const FIXED = tryFix("check")[0];

const CAPTIONS = [
  "The ops agent works. Every call stamps a row, with who it was for.",
  "A blocked call gets a row too: the attempt is what you want to find later.",
  "Later, a refund went to the wrong order. The rows say exactly what was sent.",
  "Replay: every tool is a stub that hands back its recorded result. The same wrong refund happens, and nothing real is paid.",
  "Add a check in code and replay again: the bad call is stopped.",
];

const ICON = { ok: Check, error: X, blocked: Lock } as const;

function Row({ r, hidden }: { r: ToolLogRecord; hidden?: boolean }) {
  const Icon = ICON[r.outcome];
  return (
    <li className={`flex items-start gap-2 rounded-control border border-line px-2 py-1 ${hidden ? "invisible" : ""}`}>
      <Icon aria-hidden className="mt-0.5 size-3.5 shrink-0" />
      <span className="min-w-0 flex-1">
        <span className="font-mono wrap-anywhere">
          {stamp(r.time)} · {r.runId} ·{r.actingUser} · {r.tool}({Object.values(r.args).slice(0, 2).join(", ")})
        </span>
        <span className="block font-semibold">{r.outcome === "blocked" ? "blocked: recipient not allowed" : r.outcome}</span>
      </span>
    </li>
  );
}

function Replay({ lines, note }: { lines: { text: string; tag: string }[]; note: string }) {
  return (
    <div className="flex flex-col gap-1.5">
      <p className="flex items-center gap-1.5 text-sm font-semibold">
        <Rewind aria-hidden className="size-4" /> {note}
      </p>
      <ul className="flex flex-col gap-1">
        {lines.map((l, i) => (
          <li key={i} className="rounded-control border border-dashed border-line-strong px-2 py-1">
            <span className="font-mono wrap-anywhere">{l.text}</span>
            <span className="block font-semibold">{l.tag}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

const calls = (outcome: typeof REPLAY, tag: (line: string, i: number) => string) =>
  outcome.diff.filter((d) => d.after && !d.after.startsWith("answer:")).map((d, i) => ({ text: d.after!.replace(/,"reason":"[^"]*"/, ""), tag: tag(d.after!, i) }));

export default function ToolLedger() {
  return (
    <AnimFrame
      label={`A tool log fills with one row per call: the time, run, acting user, tool, arguments and outcome. One send_email row is marked blocked. A later run refunded order A-10243 after looking up A-10234. A replay with recorded results reproduces it; with a check in code the refund is blocked.`}
      caption={`Every row, replay and verdict is computed from real runs of the agent engine. ${SIMULATED_LABEL}`}
      illustrative
      frames={CAPTIONS.length}
      frameMs={5200}
      staticFrame={4}
    >
      {(frame) => (
        <div className="flex flex-col gap-2.5 text-xs">
          <Stacked frame={frame}>
            {CAPTIONS.map((c) => (
              <p key={c} className="text-sm font-semibold">
                {c}
              </p>
            ))}
          </Stacked>
          <Stacked frame={frame < 3 ? 0 : frame - 2}>
            {[
              <ul key="ledger" aria-label="The tool log" className="flex flex-col gap-1">
                {ROWS.map((r, i) => (
                  <Row key={i} r={r} hidden={frame === 0 ? i > 0 : frame === 1 ? i > 1 : false} />
                ))}
              </ul>,
              <Replay key="replay" note="Replay, recorded results only" lines={calls(REPLAY, () => "recorded result")} />,
              <Replay key="fixed" note="Replay with the check" lines={calls(FIXED, (line) => (line.includes("blocked") ? "✓ fixed: the bad step is blocked" : "recorded result"))} />,
            ]}
          </Stacked>
        </div>
      )}
    </AnimFrame>
  );
}
