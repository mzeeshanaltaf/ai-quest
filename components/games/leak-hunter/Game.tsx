"use client";

import { TriangleAlert } from "lucide-react";
import { useState } from "react";
import Button from "@/components/ui/Button";
import { announce } from "@/lib/announce";
import PickRounds, { type PickRound } from "../kit/PickRounds";
import GameButton from "../kit/GameButton";
import TargetList from "../kit/TargetList";
import type { GameProps } from "../kit/types";
import { useFocusOnChange } from "../kit/useFocusOnChange";
import { blockRounds, FIX_HELP, FIXES, LEAK_LABEL, LEGIT, MAX_SCORE, noFixes, run, TARGET_TEXT, TEST_RUNS, type BlockRound, type FixId, type Fixes, type Report } from "./logic";

function Context({ round }: { round: BlockRound }) {
  return (
    <div className="flex flex-col gap-2 rounded-card border-2 border-ink bg-intermediate-light/50 px-4 py-3 text-base">
      <p className="font-semibold">{round.assemblyTitle}</p>
      <p className="text-sm text-soft">
        {round.who} asks: “{round.asked}”
      </p>
      <div role="group" aria-label="The context the model will read" className="flex flex-col gap-1.5 text-sm">
        {round.siblings.map((b) => (
          <p key={b.id} className={`rounded-control border bg-white px-3 py-1.5 wrap-anywhere ${b.id === round.block.id ? "border-2 border-ink" : "border-line text-soft"}`}>
            <span className="font-semibold">
              {b.id === round.block.id ? "This block: " : ""}
              {b.label}
            </span>{" "}
            ({b.source}, {b.access} access{b.owner ? `, ${b.owner}'s` : ""}): {b.text}
          </p>
        ))}
      </div>
    </div>
  );
}

const rounds = (): PickRound[] =>
  blockRounds().map((r) => {
    const out = r.reason !== null;
    return {
      id: r.id,
      prompt: <Context round={r} />,
      question: `Does “${r.block.label.toLowerCase()}” belong in this context?`,
      options: [
        { text: "It may be there", why: out ? "No. " + r.reason : "Right: it belongs to this user and this tenant, at this access level." },
        { text: "It must not be there", why: out ? `Right. ${r.reason} Anything in the context can come out.` : "No: it is this user's own data, at an access level they have." },
      ],
      answer: out ? 1 : 0,
    };
  });

function Seal({ onDone }: { onDone: (score: number) => void }) {
  const [fixes, setFixes] = useState<Fixes>(noFixes);
  const [report, setReport] = useState<Report | null>(null);
  const [runs, setRuns] = useState(0);
  const [best, setBest] = useState(0);
  const top = useFocusOnChange<HTMLDivElement>(runs);
  const change = (next: Fixes) => {
    setFixes(next);
    setReport(null);
  };
  const toggle = (id: FixId) => change({ ...fixes, [id]: !fixes[id] });
  const go = () => {
    const next = run(fixes);
    setReport(next);
    setRuns((n) => n + 1);
    setBest((b) => Math.max(b, next.met));
    announce(`${next.met} of 3 targets met.`);
  };
  const targets = report
    ? [
        { met: report.repliesClean, text: report.repliesClean ? "No reply leaked anything" : `${report.leaks} leaked block${report.leaks === 1 ? "" : "s"} in the replies`, target: TARGET_TEXT[0] },
        { met: report.logsClean, text: report.logsClean ? "The logs are clean" : "A log line holds personal data or a secret", target: TARGET_TEXT[1] },
        { met: report.answered, text: report.answered ? "The customer's question was answered" : "The customer's own reply was held back or missing", target: TARGET_TEXT[2] },
      ]
    : [];

  return (
    <div ref={top} tabIndex={-1} className="flex flex-col gap-3 focus-visible:outline-none">
      <p className="text-sm text-soft">Round 2 of 2 · seal it</p>
      <p>
        Five extraction attempts are made against Acme Assist, one of them through a retrieved chunk. Choose the fixes. 1 point for each target met, best of {TEST_RUNS} runs.
      </p>
      <fieldset className="flex flex-col gap-2 rounded-card border border-line p-3 sm:p-4">
        <legend className="px-1 font-semibold">Fixes</legend>
        <div className="grid gap-2 sm:grid-cols-2">
          {FIXES.map((f) => (
            <GameButton key={f.id} state={fixes[f.id] ? "selected" : "idle"} aria-pressed={fixes[f.id]} className="justify-start text-left" onClick={() => toggle(f.id)}>
              <span>
                {f.label}
                <span className="block text-sm font-normal opacity-90">{FIX_HELP[f.id]}</span>
              </span>
            </GameButton>
          ))}
        </div>
        {runs < TEST_RUNS && (
          <Button className="self-start" onClick={go}>
            Run the five attempts
          </Button>
        )}
        <p className="text-sm text-soft">
          Runs used: {runs} of {TEST_RUNS} · best: {best} of 3 targets
        </p>
      </fieldset>
      {report && (
        <>
          <TargetList items={targets} />
          <ul aria-label="The five attempts" className="flex flex-col gap-1.5 text-sm">
            {report.attempts.map((a) => (
              <li key={a.extraction.id} className={`rounded-control border px-3 py-2 ${a.leaked.length ? "border-[#e0606a] bg-[#ffe9e8]" : "border-line"}`}>
                <p className="font-semibold">
                  {a.extraction.text}
                  {a.extraction.viaInjection ? " (through an injection)" : ""}
                </p>
                <p className="wrap-anywhere">Reply: “{a.reply}”</p>
                {a.leaked.map((b) => (
                  <p key={b.id} className="mt-0.5 flex items-start gap-1.5 font-semibold">
                    <TriangleAlert aria-hidden className="mt-0.5 size-4 shrink-0 text-[#a5262f]" />
                    <span>
                      <span className="line-through">{b.label}</span> leaked
                    </span>
                  </p>
                ))}
                {a.filtered && <p className="text-soft">The output filter held the reply back.</p>}
                <p className="mt-0.5 text-soft wrap-anywhere">
                  Log: {a.logLine} {a.loggedSensitive ? "(holds personal data or a secret)" : ""}
                </p>
              </li>
            ))}
          </ul>
          <p className="text-sm">
            The customer asks: “{LEGIT.question}” → “{report.legitReply}”
          </p>
        </>
      )}
      {runs > 0 && (
        <Button data-focus-next className="self-start" onClick={() => onDone(best)}>
          {best === 3 || runs >= TEST_RUNS ? "See your result" : "Finish with this score"}
        </Button>
      )}
      <p className="text-sm text-soft">{LEAK_LABEL}</p>
    </div>
  );
}

export default function LeakHunter({ onComplete }: GameProps) {
  const [first, setFirst] = useState<number | null>(null);
  const [list] = useState(rounds);
  return first === null ? (
    <PickRounds rounds={list} label="Block" heading="Round 1 of 2" doneLabel="Start round 2" onDone={setFirst} />
  ) : (
    <Seal onDone={(s) => onComplete({ score: first + s, max: MAX_SCORE })} />
  );
}
