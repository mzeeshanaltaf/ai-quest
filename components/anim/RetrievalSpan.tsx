"use client";

import { AlertTriangle, Archive, Check, Plus } from "lucide-react";
import { germanBroken, germanFixed } from "@/data/topics/ai-observability/traces";
import { GERMAN_RETURNS } from "@/data/topics/ai-observability/traffic";
import type { RetrievalRecord } from "@/lib/obs/instrument";
import { TOY_EMBEDDING_LABEL } from "@/lib/rag/toyEmbed";
import AnimFrame from "./AnimFrame";

const BROKEN = germanBroken();
const FIXED = germanFixed();

const CAPTIONS = [
  "A customer asks, in German, how long they have to send boots back. The retrieval span records the query as received.",
  "Then the filters that ran. Only one: access=public. There is no status filter.",
  "The ranked results, with document versions and scores. Rank 1 is the archived 2024 policy.",
  "The model answered from rank 1: 14 days. Wrong, and nothing errored.",
  "Add the missing filter, status=current, and replay the same query.",
  "Now the current German policy is first, and the answer says 30 days.",
];

function Results({ record, highlight }: { record: RetrievalRecord; highlight: boolean }) {
  return (
    <ol aria-label="Results" className="flex flex-col gap-1">
      {[...record.results].sort((a, b) => (a.rankAfter ?? a.rankBefore) - (b.rankAfter ?? b.rankBefore)).slice(0, 4).map((r) => {
        const archived = r.status === "archived";
        return (
          <li
            key={r.chunkId}
            className={`flex flex-wrap items-center gap-x-2 gap-y-0.5 rounded-control border px-2 py-1 ${archived && highlight ? "border-[#e0606a] bg-[#ffe9e8]" : "border-line bg-white"}`}
          >
            <span className="font-semibold">#{r.rankAfter ?? r.rankBefore}</span>
            <span className="font-mono text-xs wrap-anywhere">
              {r.docId}@v{r.version}
            </span>
            <span className="text-xs text-soft">score {r.score.toFixed(3)}</span>
            {r.inPrompt && <span className="text-xs text-soft">in prompt</span>}
            {archived && (
              <span className="flex items-center gap-1 text-xs font-semibold">
                <Archive aria-hidden className="size-3.5" /> archived document
              </span>
            )}
          </li>
        );
      })}
    </ol>
  );
}

export default function RetrievalSpan() {
  return (
    <AnimFrame
      label="A retrieval span for a German question about returning boots. Its filters show only access=public. Rank 1 is the archived 2024 returns policy, and the answer says 14 days, which is wrong. Adding the missing status=current filter and replaying the query puts the current German policy first, and the answer says 30 days."
      caption={TOY_EMBEDDING_LABEL}
      illustrative
      frames={CAPTIONS.length}
      frameMs={4200}
    >
      {(frame) => {
        const fixed = frame >= 4;
        const record = frame >= 5 ? FIXED : BROKEN;
        return (
          <div className="flex flex-col gap-2.5 text-sm">
            <p className="min-h-12 font-semibold">{CAPTIONS[frame]}</p>
            <div className="rounded-control border-2 border-ink px-3 py-2">
              <p className="font-mono text-xs">retrieval knowledge-base</p>
              <p className="mt-1">
                <span className="text-soft">query:</span> “{GERMAN_RETURNS.question}”
              </p>
              <div className={`mt-2 flex flex-wrap items-center gap-1.5 ${frame >= 1 ? "" : "invisible"}`}>
                <span className="text-soft">filters:</span>
                <span className="rounded-full border border-line bg-mist px-2 py-0.5 font-mono text-xs">access=public</span>
                {fixed ? (
                  <span className="inline-flex items-center gap-1 rounded-full border-2 border-brand-dark bg-brand-light px-2 py-0.5 font-mono text-xs">
                    <Plus aria-hidden className="size-3" /> status=current
                  </span>
                ) : (
                  <span className="rounded-full border border-dashed border-line-strong px-2 py-0.5 text-xs text-soft">no status filter</span>
                )}
              </div>
              <div className={`mt-2 ${frame >= 2 && frame !== 4 ? "" : "invisible"}`}>
                <Results record={record} highlight={frame >= 2 && frame < 4} />
              </div>
            </div>
            <div className={frame === 3 || frame === 5 ? "" : "invisible"}>
              {frame === 5 ? (
                <p className="flex items-start gap-2 rounded-control border-2 border-brand-dark bg-brand-light px-3 py-2">
                  <Check aria-hidden className="mt-0.5 size-4 shrink-0" />
                  <span>
                    <span className="font-semibold">Answer:</span> {GERMAN_RETURNS.rightAnswer}
                  </span>
                </p>
              ) : (
                <p className="flex items-start gap-2 rounded-control border border-[#e0606a] bg-[#ffe9e8] px-3 py-2">
                  <AlertTriangle aria-hidden className="mt-0.5 size-4 shrink-0" />
                  <span>
                    <span className="font-semibold">Answer (wrong):</span> <s>{GERMAN_RETURNS.wrongAnswer}</s>
                  </span>
                </p>
              )}
            </div>
          </div>
        );
      }}
    </AnimFrame>
  );
}
