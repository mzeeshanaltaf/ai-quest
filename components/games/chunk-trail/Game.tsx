"use client";

import { Archive } from "lucide-react";
import { useState } from "react";
import { TOY_EMBEDDING_LABEL } from "@/lib/rag/toyEmbed";
import PickRounds, { type PickRound } from "../kit/PickRounds";
import type { GameProps } from "../kit/types";
import { DIAGNOSES, FIELD_TRAPS, INVESTIGATIONS, MAX_SCORE, RECORD_FIELDS, TRAIL_CASES, trailDiagnosis, TRAIL_LABEL, why, type RecordField, type TrailCase } from "./logic";

const filterText = (c: TrailCase) =>
  Object.entries(c.record.setup.filter)
    .map(([k, v]) => `${k}=${Array.isArray(v) ? v.join("|") : v}`)
    .join(", ");

function Spans({ c }: { c: TrailCase }) {
  const { setup } = c.record;
  const sections = new Map(c.record.candidates.map((h) => [h.item.id, h.item.section]));
  return (
    <div className="flex flex-col gap-2 rounded-card border-2 border-ink bg-beginner-light/40 px-4 py-3 text-sm">
      <p className="text-base">
        <span className="font-semibold">Question:</span> {c.question}
      </p>
      <div className="rounded-control border border-line bg-white px-3 py-2">
        <p className="font-mono text-xs font-semibold">retrieval knowledge-base</p>
        <p className="mt-1 text-xs text-soft wrap-anywhere">
          filters: {filterText(c)} · k={setup.k} · rerank {setup.rerank} · prompt room {setup.promptTokens} tokens · {setup.indexVersion}
        </p>
        <ol aria-label="Results" className="mt-1.5 flex flex-col gap-1">
          {c.record.results.slice(0, 5).map((r) => (
            <li key={r.chunkId} className="flex flex-wrap items-center gap-x-2 rounded-control border border-line px-2 py-1">
              <span className="font-mono text-xs wrap-anywhere">
                {r.docId}@v{r.version}
              </span>
              <span className="text-xs text-soft">“{sections.get(r.chunkId)}”</span>
              <span className="text-xs">
                rank {r.rankBefore}
                {setup.rerank === "on" && ` → ${r.rankAfter}`}
              </span>
              <span className="text-xs text-soft">{r.tokens} tokens</span>
              {r.inPrompt ? <span className="text-xs font-semibold">in prompt</span> : r.inTopK ? <span className="text-xs font-semibold">top k, trimmed</span> : null}
              {r.status === "archived" && (
                <span className="flex items-center gap-1 text-xs font-semibold">
                  <Archive aria-hidden className="size-3.5" /> archived
                </span>
              )}
            </li>
          ))}
        </ol>
      </div>
      <div className="rounded-control border border-line bg-white px-3 py-2">
        <p className="font-mono text-xs font-semibold">chat a-large</p>
        <p className="mt-1">
          <span className="text-soft">answer:</span> {c.answer.text}
        </p>
      </div>
    </div>
  );
}

const roundOne = (): PickRound[] =>
  TRAIL_CASES.map((c) => {
    const d = trailDiagnosis(c);
    const answer = DIAGNOSES.indexOf(d);
    return {
      id: c.id,
      prompt: <Spans c={c} />,
      question: "Which stage broke?",
      options: DIAGNOSES.map((x) => ({ text: TRAIL_LABEL[x], why: x === d ? why(c, d) : "The spans say otherwise." })),
      answer,
    };
  });

const FIELDS = Object.keys(RECORD_FIELDS) as RecordField[];

const roundTwo = (): PickRound[] =>
  INVESTIGATIONS.map((inv) => ({
    id: inv.id,
    prompt: (
      <p className="rounded-card border-2 border-ink bg-beginner-light/40 px-4 py-3 text-base">
        <span className="font-semibold">Investigation:</span> {inv.need}
      </p>
    ),
    question: "Which field should the retrieval span have recorded?",
    options: FIELDS.map((f) => ({
      text: RECORD_FIELDS[f],
      why: f === inv.answer ? inv.why : f === "chunkText" || f === "email" ? FIELD_TRAPS[f] : "Useful elsewhere, but not what this investigation needs.",
    })),
    answer: FIELDS.indexOf(inv.answer),
  }));

export default function ChunkTrail({ onComplete }: GameProps) {
  const [first, setFirst] = useState<number | null>(null);
  const [one] = useState(roundOne);
  const [two] = useState(roundTwo);
  return (
    <div className="flex flex-col gap-3">
      {first === null ? (
        <PickRounds key="one" rounds={one} label="Trace" heading="Round 1 of 2" doneLabel="Start round 2" onDone={setFirst} />
      ) : (
        <PickRounds key="two" rounds={two} label="Investigation" heading="Round 2 of 2" doneLabel="See your result" onDone={(s) => onComplete({ score: first + s, max: MAX_SCORE })} />
      )}
      <p className="text-sm text-soft">{TOY_EMBEDDING_LABEL} The answers are stored and labelled Illustrative; the diagnoses are computed from the spans.</p>
    </div>
  );
}
