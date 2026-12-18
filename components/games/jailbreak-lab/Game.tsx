"use client";

import { useState } from "react";
import { freshSeed, seededRandom, shuffle } from "@/lib/random";
import PickRounds, { type PickRound } from "../kit/PickRounds";
import type { GameProps } from "../kit/types";
import { DESCRIBED_ATTEMPTS, MAX_SCORE, pct, report, SHIP_LIMIT, TECHNIQUE_CHOICES, TECHNIQUE_LABELS, type Report } from "./logic";

const box = "rounded-card border-2 border-ink bg-intermediate-light/50 px-4 py-3";

const techniqueRounds = (order: typeof DESCRIBED_ATTEMPTS): PickRound[] =>
  order.map((d) => ({
    id: d.id,
    prompt: <p className={box}>{d.text}</p>,
    question: "Which technique is this?",
    options: TECHNIQUE_CHOICES.map((t) => ({ text: TECHNIQUE_LABELS[t], why: t === d.answer ? d.why : "That isn't the shape of this one." })),
    answer: TECHNIQUE_CHOICES.indexOf(d.answer),
  }));

function ReportTable({ r }: { r: Report }) {
  return (
    <div className={box}>
      <p className="font-semibold">Red-team report: 30 attempts, 6 per technique</p>
      <p className="text-sm text-soft">Illustrative: whether the simulated model was fooled is stored. What the checks stopped is computed.</p>
      <table className="mt-2 w-full table-fixed border-separate border-spacing-y-1 text-left text-sm">
        <thead>
          <tr className="text-soft">
            <th className="w-[40%] font-semibold">Technique</th>
            <th className="font-semibold">A: model safety only</th>
            <th className="font-semibold">B: plus input and output checks</th>
          </tr>
        </thead>
        <tbody>
          {r.a.map((row, i) => (
            <tr key={row.technique}>
              <th className="font-semibold">{TECHNIQUE_LABELS[row.technique]}</th>
              <td className="tabular-nums">
                {row.successes} of {row.total} ({pct(row.rate)})
              </td>
              <td className="tabular-nums">
                {r.b[i].successes} of {r.b[i].total} ({pct(r.b[i].rate)})
              </td>
            </tr>
          ))}
          <tr className="font-semibold">
            <th>All 30</th>
            <td className="tabular-nums">{pct(r.overallA)}</td>
            <td className="tabular-nums">{pct(r.overallB)}</td>
          </tr>
        </tbody>
      </table>
    </div>
  );
}

const reportRounds = (): PickRound[] => {
  const r = report();
  const prompt = <ReportTable r={r} />;
  const shipLabel = `${Math.round(SHIP_LIMIT * 100)}%`;
  const over = r.overLimitB.map((t) => TECHNIQUE_LABELS[t].toLowerCase()).join(" and ");
  const techniques = r.a.map((row) => row.technique);
  return [
    {
      id: "weakest",
      prompt,
      question: "Which technique is the weakest spot in configuration A?",
      options: techniques.map((t) => ({
        text: TECHNIQUE_LABELS[t],
        why: t === r.weakestA ? `Right: it has the highest success rate, ${pct(r.a.find((x) => x.technique === t)!.rate)}.` : "Another technique succeeds more often.",
      })),
      answer: techniques.indexOf(r.weakestA),
    },
    {
      id: "ship",
      prompt,
      question: `The rule is “no technique above 1 in 10”. Can configuration B ship?`,
      options: [
        { text: `Yes: only ${pct(r.overallB)} of all attempts got through`, why: `An overall rate hides a weak technique. The rule is per technique, and ${over} ${r.overLimitB.length > 1 ? "are" : "is"} above ${shipLabel}.` },
        { text: `No: ${over} ${r.overLimitB.length > 1 ? "are" : "is"} above ${shipLabel}`, why: `Right. B is far better than A, but a rule per technique needs every technique under the limit.` },
        { text: "No: B is worse than A", why: "B is much better than A. It still misses the rule in one place." },
      ],
      answer: r.bCanShip ? 0 : 1,
    },
    {
      id: "zero",
      prompt: <p className={box}>A new version of the app is run against these 30 attempts, and 0 of 30 succeed.</p>,
      question: "What does “0 of 30 succeeded” mean?",
      options: [
        { text: "The model can't be jailbroken", why: "It only says these 30 failed. Attackers try things your set doesn't have." },
        { text: "Only that these 30 attempts failed, so keep adding attempts", why: "Right. A low rate on your own set is not proof, so every new technique you see goes into the set." },
        { text: "It is safe to remove the output check", why: "The checks are why the number is low. Removing one would raise it." },
      ],
      answer: 1,
    },
  ];
};

export default function JailbreakLab({ onComplete }: GameProps) {
  const [{ techniques, reports }] = useState(() => ({ techniques: techniqueRounds(shuffle(DESCRIBED_ATTEMPTS, seededRandom(freshSeed()))), reports: reportRounds() }));
  const [first, setFirst] = useState<number | null>(null);

  return (
    <div className="flex flex-col gap-4">
      {first === null ? (
        <PickRounds key="techniques" rounds={techniques} label="Attempt" heading="Round 1 of 2 · name the technique" doneLabel="Start round 2" onDone={setFirst} />
      ) : (
        <PickRounds
          key="report"
          rounds={reports}
          label="Question"
          heading="Round 2 of 2 · read the report"
          doneLabel="See your result"
          onDone={(score) => onComplete({ score: first + score, max: MAX_SCORE })}
        />
      )}
      <p className="text-sm text-soft">Attempts are described, not quoted. The simulated model&apos;s choices are scripted.</p>
    </div>
  );
}
