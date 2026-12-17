"use client";

import { AlertTriangle, Check } from "lucide-react";
import { useState } from "react";
import CodeBlock from "@/components/ui/CodeBlock";
import { TENANCY_LABEL } from "@/data/topics/ai-app-engineering/tenancy";
import { freshSeed, seededRandom, shuffle } from "@/lib/random";
import type { Row } from "@/lib/appeng/tenancy";
import PickRounds, { type PickRound } from "../kit/PickRounds";
import type { GameProps } from "../kit/types";
import { useFocusOnChange } from "../kit/useFocusOnChange";
import { codeOf, DESIGN_ROUNDS, DESIGNS, GUARD_CASES, MAX_SCORE, paramsFor, runCase } from "./logic";

const SOURCE: Record<string, string> = { session: "the verified session", url: "the URL", body: "the request body" };

function RowList({ rows, label }: { rows: Row[]; label: string }) {
  if (rows.length === 0) return <p className="text-sm text-soft">{label}: no rows.</p>;
  return (
    <ul aria-label={label} className="flex flex-col gap-1 text-sm">
      {rows.map((row) => {
        const other = row.tenant_id !== "t-acme";
        return (
          <li key={row.id} className={`flex flex-wrap items-center gap-x-2 rounded-control border px-3 py-1.5 ${other ? "border-[#e0606a] bg-[#ffe9e8]" : "border-line"}`}>
            {other ? <AlertTriangle aria-hidden className="size-4 shrink-0 text-[#a5262f]" /> : <Check aria-hidden className="size-4 shrink-0 text-brand-ink" />}
            <span className={`font-mono font-semibold ${other ? "line-through decoration-2" : ""}`}>{row.id}</span>
            <span className="min-w-0 flex-1 basis-40 wrap-anywhere">{String(row.title ?? row.customer ?? row.reply)}</span>
            <span className="font-semibold">{other ? `another tenant's (${row.tenant_id})` : "Acme's own"}</span>
          </li>
        );
      })}
    </ul>
  );
}

const paths: PickRound[] = GUARD_CASES.map((c) => {
  const result = runCase(c);
  return {
    id: c.id,
    prompt: (
      <div className="flex flex-col gap-2">
        <p className="rounded-card border-2 border-ink bg-advanced-light/50 px-4 py-3">
          <span className="block font-semibold">{c.title}</span>
          <span className="block text-[15px]">{c.setup}</span>
        </p>
        <CodeBlock label={c.query.kind === "cache" ? "Redis" : "SQL · PostgreSQL"} code={codeOf(c)} />
        {paramsFor(c).length > 0 && (
          <ul className="text-sm">
            {paramsFor(c).map((p) => (
              <li key={p.placeholder}>
                <span className="font-mono font-semibold">{p.placeholder}</span> is <span className="font-mono">{p.value}</span>, from {SOURCE[p.from]}
              </li>
            ))}
          </ul>
        )}
        <p className="text-sm text-soft">Run as u-101, an agent at t-acme{c.options.rls ? ", with row-level security on" : ""}.</p>
      </div>
    ),
    question: "Does this leak another tenant's data?",
    options: [
      { text: "Safe", why: result.verdict === "safe" ? c.why : "It isn't safe. See the rows below." },
      { text: "It leaks", why: result.verdict === "leaks" ? c.why : "Nothing from another tenant came back." },
    ],
    answer: result.verdict === "safe" ? 0 : 1,
    reveal: (
      <div className="flex flex-col gap-2">
        <RowList rows={result.rows} label="Rows returned to u-101" />
        {result.removed.length > 0 && <p className="text-sm text-soft">The database or the app removed {result.removed.map((r) => r.id).join(", ")} before they got out.</p>}
      </div>
    ),
  };
});

export default function TenantGuard({ onComplete }: GameProps) {
  const [stage, setStage] = useState<{ n: 1 | 2; points: number }>({ n: 1, points: 0 });
  const top = useFocusOnChange<HTMLDivElement>(stage.n);
  const [designs] = useState<PickRound[]>(() => {
    const rng = seededRandom(freshSeed());
    return DESIGN_ROUNDS.map((round) => {
      const options = shuffle(DESIGNS, rng);
      return {
        id: round.id,
        prompt: <p className="rounded-card border-2 border-ink bg-advanced-light/50 px-4 py-3 text-lg">{round.customer}</p>,
        question: "Which design fits?",
        options: options.map((o) => ({ text: o.text, why: round.why[o.id] })),
        answer: options.findIndex((o) => o.id === round.answer),
      };
    });
  });

  return (
    <div ref={top} tabIndex={-1} className="flex flex-col gap-3 focus-visible:outline-none">
      {stage.n === 1 ? (
        <PickRounds key="paths" heading="Round 1 of 2" label="Code path" doneLabel="Start round 2" rounds={paths} onDone={(s) => setStage({ n: 2, points: s })} />
      ) : (
        <PickRounds key="designs" heading="Round 2 of 2" label="Customer" doneLabel="See your result" rounds={designs} onDone={(s) => onComplete({ score: stage.points + s, max: MAX_SCORE })} />
      )}
      <p className="text-sm text-soft">{TENANCY_LABEL}</p>
    </div>
  );
}
