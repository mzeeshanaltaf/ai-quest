"use client";

import { Link2Off } from "lucide-react";
import { useState } from "react";
import Button from "@/components/ui/Button";
import { clock } from "@/lib/obs/logs";
import { FAULT_LABEL } from "@/lib/obs/audit";
import { freshSeed, seededRandom, shuffle } from "@/lib/random";
import BinSorter from "../kit/BinSorter";
import Feedback from "../kit/Feedback";
import GameButton, { type ChoiceState } from "../kit/GameButton";
import PickOne from "../kit/PickOne";
import ProgressDots from "../kit/ProgressDots";
import { countRight } from "../kit/sorting";
import type { GameProps } from "../kit/types";
import { useFocusOnChange } from "../kit/useFocusOnChange";
import { APPROVER_OPTIONS, APPROVER_WHY, approver, BINS, brokenSeq, CARDS, chainOf, currentVersion, MAX_SCORE, refundEntry, REPLACED_AT_SEQ, rows, usedVersion, verification } from "./logic";

const LABEL = "Illustrative: the entries are made up. The hashes and the verification are computed with SHA-256.";

const short = (hash: string) => hash.slice(0, 8);

/** Every entry as a button, so a learner can point at one. */
function Entries({ showHashes, answer, picked, none, onPick }: { showHashes: boolean; answer: number; picked: number | null; none: string; onPick: (seq: number) => void }) {
  const state = (seq: number): ChoiceState => (picked === null ? "idle" : seq === answer ? "correct" : seq === picked ? "wrong" : "dim");
  return (
    <div role="group" aria-label="Log entries" className="flex flex-col gap-1">
      {rows().map(({ entry, now }) => (
        <GameButton key={entry.seq} state={state(entry.seq)} aria-disabled={picked !== null} className="w-full justify-start text-left text-sm font-medium" onClick={() => picked === null && onPick(entry.seq)}>
          <span className="flex min-w-0 flex-col">
            <span className="wrap-anywhere">
              <strong className="font-semibold">{entry.seq}.</strong> {clock(entry.time)} {entry.actor} · {entry.action} · {entry.target}
              {entry.detail ? ` · ${entry.detail}` : ""}
              {entry.policyVersion ? ` · policy ${entry.policyVersion}` : ""}
            </span>
            {showHashes && (
              <span className="font-mono text-xs wrap-anywhere">
                stored {short(entry.hash)} · content hashes to {short(now)}
              </span>
            )}
          </span>
        </GameButton>
      ))}
      <GameButton state={state(0)} aria-disabled={picked !== null} className="w-full text-sm" onClick={() => picked === null && onPick(0)}>
        {none}
      </GameButton>
    </div>
  );
}

function Questions({ onDone }: { onDone: (score: number) => void }) {
  const [step, setStep] = useState(0);
  const [scores, setScores] = useState<number[]>([]);
  const [picked, setPicked] = useState<number | null>(null);
  const [right, setRight] = useState<boolean | null>(null);
  const top = useFocusOnChange<HTMLDivElement>(step);
  const broken = brokenSeq();
  const fault = verification();

  const answered = right !== null;
  const next = () => {
    const all = [...scores, Number(right)];
    if (step === 2) return onDone(all.reduce((a, b) => a + b, 0));
    setScores(all);
    setStep(step + 1);
    setPicked(null);
    setRight(null);
  };
  const tap = (answer: number) => (seq: number) => {
    setPicked(seq);
    setRight(seq === answer);
  };

  return (
    <div ref={top} tabIndex={-1} className="flex flex-col gap-3 focus-visible:outline-none">
      <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1">
        <ProgressDots results={scores} total={3} label="Question" />
        <p className="text-sm text-soft">Round 2 of 2 · the disputed refund · question {step + 1} of 3</p>
      </div>
      {step === 0 && (
        <>
          <p className="font-semibold">The refund of A-10243 is disputed. Is this log intact? Tap the first broken entry.</p>
          <p className="text-sm text-soft">Each entry stores a hash of its content and of the entry before. Compare the stored hash with what the content hashes to now.</p>
          <Entries showHashes answer={broken} picked={picked} none="The chain is intact" onPick={tap(broken)} />
          {answered && !fault.ok && (
            <Feedback tone={right ? "good" : "bad"} title={right ? "Right. 1 point." : "Not that one."}>
              <p className="flex items-start gap-1.5">
                <Link2Off aria-hidden className="mt-1 size-4 shrink-0" />
                <span>
                  Entry {fault.seq}. {FAULT_LABEL[fault.fault]}. Someone changed it after it was written, and the hash gives it away.
                </span>
              </p>
            </Feedback>
          )}
        </>
      )}
      {step === 1 && (
        <>
          <div className="rounded-card border-2 border-ink bg-advanced-light/40 px-4 py-3 text-base">
            <p className="font-semibold">Entry {refundEntry().seq}: the refund</p>
            <p className="text-sm">
              {chainOf(refundEntry())
                .filter((l) => l.role !== "Approved by")
                .map((l) => `${l.role}: ${l.value}`)
                .join(" · ")}
            </p>
          </div>
          <PickOne
            key="approver"
            label="Follow the chain: who approved it?"
            options={APPROVER_OPTIONS.map((a) => ({ text: a, why: APPROVER_WHY[a] }))}
            answer={APPROVER_OPTIONS.findIndex((a) => a === approver())}
            onPick={setRight}
          />
        </>
      )}
      {step === 2 && (
        <>
          <p className="font-semibold">
            The agent refunded under policy {usedVersion()}. Was that the current one? Tap the entry where {usedVersion()} was replaced.
          </p>
          <Entries showHashes={false} answer={REPLACED_AT_SEQ} picked={picked} none={`${usedVersion()} was still current`} onPick={tap(REPLACED_AT_SEQ)} />
          {answered && (
            <Feedback tone={right ? "good" : "bad"} title={right ? "Right. 1 point." : "Not that one."}>
              <p>
                Entry {REPLACED_AT_SEQ} published {currentVersion()} hours before the refund, which still cites {usedVersion()}. The agent was working from an out-of-date policy.
              </p>
            </Feedback>
          )}
        </>
      )}
      {answered && (
        <Button data-focus-next className="self-start" onClick={next}>
          {step === 2 ? "See your result" : "Next question"}
        </Button>
      )}
      <p className="text-sm text-soft">{LABEL}</p>
    </div>
  );
}

export default function AuditTrail({ onComplete }: GameProps) {
  const [sorted, setSorted] = useState<number | null>(null);
  const [cards] = useState(() => shuffle(CARDS, seededRandom(freshSeed())));
  const top = useFocusOnChange<HTMLDivElement>(sorted === null ? 0 : 1);
  return (
    <div ref={top} tabIndex={-1} className="flex flex-col gap-3 focus-visible:outline-none">
      {sorted === null ? (
        <>
          <p className="text-sm text-soft">Round 1 of 2 · where does it go</p>
          <BinSorter bins={BINS} cards={cards} question="Where is this recorded?" doneLabel="Start round 2" onDone={(placed) => setSorted(countRight(CARDS, placed))} />
        </>
      ) : (
        <Questions onDone={(s) => onComplete({ score: sorted + s, max: MAX_SCORE })} />
      )}
    </div>
  );
}
