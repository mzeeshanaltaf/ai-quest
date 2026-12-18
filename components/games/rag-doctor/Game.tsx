"use client";

import { Check, CircleHelp, X } from "lucide-react";
import { useState } from "react";
import { freshSeed, seededRandom, shuffle } from "@/lib/random";
import Choice from "../kit/Choice";
import PickRounds, { type PickRound } from "../kit/PickRounds";
import type { GameProps } from "../kit/types";
import {
  CASES,
  caseView,
  COMPARED,
  decisions,
  DIAGNOSES,
  DIAGNOSIS_FIX,
  DIAGNOSIS_LABEL,
  diagnosisIndex,
  MAX_SCORE,
  percent,
  PROMPTS,
  scorecard,
  shuffleOptions,
  type CaseView,
  type PromptId,
} from "./logic";

const ICON = { supported: Check, contradicted: X, "not-in-sources": CircleHelp } as const;
const WORD = { supported: "supported", contradicted: "contradicted", "not-in-sources": "not in the context" } as const;

function CaseCard({ view }: { view: CaseView }) {
  const { scored } = view;
  const g = scored.generation;
  return (
    <div className="flex flex-col gap-2 rounded-card border-2 border-ink bg-intermediate-light/50 px-4 py-3 text-base">
      <p className="font-semibold">“{view.question}”</p>
      <p className="text-sm text-soft">
        Configuration {view.case.config}: {view.configLabel}. {PROMPTS[view.case.prompt].label}: “{PROMPTS[view.case.prompt].text}”
      </p>
      <div role="group" aria-label="What was retrieved" className="flex flex-col gap-1 text-sm">
        <p className="font-semibold">Retrieved (top 3)</p>
        {view.chunks.map((c) => (
          <div key={c.id} className="rounded-control border border-line bg-white px-3 py-1.5">
            <p className="text-soft">{c.section}</p>
            {c.sentences.map((s) => (
              <p key={s.id} className="flex items-start gap-1.5 wrap-anywhere">
                {s.evidence && <Check aria-label="Evidence:" className="mt-0.5 size-3.5 shrink-0 text-brand-ink" />}
                <span className={s.evidence ? "font-semibold" : ""}>{s.text}</span>
              </p>
            ))}
          </div>
        ))}
        {view.missing.length > 0 && (
          <p className="flex items-start gap-1.5 rounded-control border border-dashed border-[#e0606a] bg-[#ffe9e8] px-3 py-1.5">
            <X aria-hidden className="mt-0.5 size-3.5 shrink-0 text-[#a5262f]" />
            <span>Evidence not retrieved: {view.missing.map((m) => m.label).join(", ")}</span>
          </p>
        )}
        {scored.retrieval.question.evidence.length === 0 && <p className="rounded-control border border-line bg-white px-3 py-1.5">No sentence in the knowledge base answers this question.</p>}
      </div>
      <div role="group" aria-label="The answer" className="flex flex-col gap-1 text-sm">
        <p className="font-semibold">Answer (Illustrative)</p>
        <p className="rounded-control border border-line bg-white px-3 py-1.5">{scored.answer.text}</p>
        {g.checked.map((c) => {
          const Icon = ICON[c.verdict];
          return (
            <p key={c.claim.id} className="flex items-start gap-1.5">
              <Icon aria-hidden className="mt-0.5 size-3.5 shrink-0" />
              <span>
                “{c.claim.text}” <strong>{WORD[c.verdict]}</strong>
              </span>
            </p>
          );
        })}
        <p className="text-soft">
          {g.abstained ? "The answer says it doesn't know." : `Faithfulness ${g.faithfulness === null ? "n/a" : percent(g.faithfulness)} · answers the question: ${g.relevant ? "yes" : "no"} (stored label)`}
        </p>
      </div>
    </div>
  );
}

const diagnoseRounds = (): PickRound[] =>
  shuffle(CASES, seededRandom(freshSeed())).map((c) => {
    const view = caseView(c);
    const answer = diagnosisIndex(view.diagnosis);
    return {
      id: c.id,
      prompt: <CaseCard view={view} />,
      question: "What is the diagnosis?",
      options: DIAGNOSES.map((d, i) => ({ text: DIAGNOSIS_LABEL[d], why: i === answer ? DIAGNOSIS_FIX[d] : `Not this one. ${DIAGNOSIS_FIX[d]}` })),
      answer,
    };
  });

function Scorecard({ config, prompt }: { config: string; prompt: PromptId }) {
  const { overall, categories } = scorecard(config, prompt);
  const rows = [...Object.entries(categories), ["All 12", overall] as const];
  return (
    <table className="w-full text-left text-sm">
      <caption className="mb-1 text-left font-semibold">
        Configuration {config} · {PROMPTS[prompt].label} (answers Illustrative; everything else computed)
      </caption>
      <thead>
        <tr className="text-soft">
          <th scope="col" className="py-1 pr-2 font-semibold">Category</th>
          <th scope="col" className="py-1 pr-2 font-semibold">Recall</th>
          <th scope="col" className="py-1 pr-2 font-semibold">Faithful</th>
          <th scope="col" className="py-1 font-semibold">On question</th>
        </tr>
      </thead>
      <tbody>
        {rows.map(([name, card]) => (
          <tr key={name} className="border-t border-line">
            <th scope="row" className="py-1.5 pr-2 font-semibold">{name}</th>
            <td className="py-1.5 pr-2">{percent(card.recall)}</td>
            <td className="py-1.5 pr-2">{percent(card.faithfulness)}</td>
            <td className="py-1.5">{percent(card.relevance)}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

function Read({ onDone }: { onDone: (score: number) => void }) {
  const [config, setConfig] = useState("A");
  const [prompt, setPrompt] = useState<PromptId>("p2");
  const [list] = useState(() => decisions().map((d) => shuffleOptions(d, seededRandom(freshSeed()))));
  const rounds: PickRound[] = list.map((d) => ({
    id: d.id,
    prompt: (
      <div className="flex flex-col gap-2 rounded-card border border-line p-3">
        <Choice legend="Configuration" value={config} onChange={setConfig} options={COMPARED.map((c) => ({ value: c.id, label: `${c.id}: ${c.label}` }))} />
        <Choice legend="Answer prompt" value={prompt} onChange={setPrompt} options={(Object.keys(PROMPTS) as PromptId[]).map((p) => ({ value: p, label: `${PROMPTS[p].label}: ${PROMPTS[p].text}` }))} />
        <Scorecard config={config} prompt={prompt} />
      </div>
    ),
    question: d.question,
    options: d.options,
    answer: d.answer,
  }));
  return <PickRounds rounds={rounds} label="Decision" heading="Round 2 of 2 · read the scorecard" doneLabel="See your result" onDone={onDone} />;
}

export default function RagDoctor({ onComplete }: GameProps) {
  const [first, setFirst] = useState<number | null>(null);
  const [rounds] = useState(diagnoseRounds);
  return first === null ? (
    <PickRounds rounds={rounds} label="Case" heading="Round 1 of 2 · diagnose" doneLabel="Start round 2" onDone={setFirst} />
  ) : (
    <Read onDone={(s) => onComplete({ score: first + s, max: MAX_SCORE })} />
  );
}
