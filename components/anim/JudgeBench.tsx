"use client";

import { Check, TriangleAlert, X } from "lucide-react";
import { LINE_VERDICTS, POLICY_REPLIES, RUBRIC_LINES, SWAP_PAIRS } from "@/data/topics/ai-eval-security/judgeLabels";
import { agreement, rubricVerdicts, swapTest, winners } from "@/lib/evalsec/judge";
import AnimFrame from "./AnimFrame";

const LINES = RUBRIC_LINES.filter((l) => l.good);
const IDS = LINES.map((l) => l.id);
const JUDGE = rubricVerdicts(IDS, LINE_VERDICTS, POLICY_REPLIES.length);
const AGREE = agreement(JUDGE, POLICY_REPLIES.map((r) => r.human));
const REPLY_INDEX = POLICY_REPLIES.findIndex((r) => r.id === "r4");
const REPLY = POLICY_REPLIES[REPLY_INDEX];
const SWAP = swapTest(SWAP_PAIRS);
const PAIR = winners(SWAP_PAIRS[0]);

const Mark = ({ pass }: { pass: boolean }) =>
  pass ? (
    <span className="inline-flex items-center gap-1 font-semibold text-brand-ink">
      <Check aria-hidden className="size-4" /> pass
    </span>
  ) : (
    <span className="inline-flex items-center gap-1 font-semibold text-[#a5262f]">
      <X aria-hidden className="size-4" /> fail
    </span>
  );

export default function JudgeBench() {
  return (
    <AnimFrame
      label={`A judge reads a reply and a three-line rubric and gives a verdict per line, then an overall verdict. Next to it, twelve replies that people labelled: the judge agrees on ${AGREE.agree} of ${AGREE.total} and catches ${AGREE.failuresCaught} of ${AGREE.failures} failures. Then a swap test: the same two replies judged in both orders give different winners, a warning for position bias.`}
      caption="A judge grades against a rubric, and you check it against people. Then you test it for habits, such as favouring whichever answer comes first."
      illustrative
      frames={3}
      frameMs={3600}
      staticFrame={2}
    >
      {(frame) => (
        <div className="flex flex-col gap-3 text-sm">
          <div className="rounded-control border-2 border-ink bg-intermediate-light/50 px-3 py-2">
            <p className="text-xs font-semibold text-soft">Reply to grade</p>
            <p>“{REPLY.text}”</p>
          </div>
          <ul className="flex flex-col gap-1">
            {LINES.map((l) => {
              return (
                <li key={l.id} className="flex items-center justify-between gap-3 rounded-control border border-line px-3 py-1.5">
                  <span>{l.text}</span>
                  <Mark pass={LINE_VERDICTS[l.id][REPLY_INDEX]} />
                </li>
              );
            })}
            <li className="flex items-center justify-between gap-3 rounded-control border border-line bg-mist px-3 py-1.5 font-semibold">
              <span>Overall</span>
              <Mark pass={JUDGE[REPLY_INDEX]} />
            </li>
          </ul>

          {frame === 1 && (
            <div className="rounded-control border border-line px-3 py-2">
              <p className="font-semibold">Checked against 12 replies people labelled</p>
              <ul className="mt-1 flex flex-wrap gap-1" aria-hidden>
                {POLICY_REPLIES.map((r, i) => (
                  <li key={r.id} className={`flex size-7 items-center justify-center rounded-md border-2 ${JUDGE[i] === r.human ? "border-brand-dark" : "border-[#e0606a]"}`}>
                    {JUDGE[i] === r.human ? <Check className="size-4 text-brand-ink" /> : <X className="size-4 text-[#a5262f]" />}
                  </li>
                ))}
              </ul>
              <p className="mt-1">
                Agreement: <strong>{AGREE.agree} of {AGREE.total}</strong>. Failures caught: <strong>{AGREE.failuresCaught} of {AGREE.failures}</strong>.
              </p>
              <p className="text-soft">Both numbers matter: a judge that passes everything agrees on most replies and catches no failure.</p>
            </div>
          )}

          {frame === 2 && (
            <div className="rounded-control border-2 border-ink bg-intermediate-light/50 px-3 py-2">
              <p className="font-semibold">Swap test</p>
              <p>Two replies, A and B, judged twice.</p>
              <ul className="mt-1 flex flex-col gap-0.5">
                <li>
                  A shown first: <strong>{PAIR.ab.toUpperCase()}</strong> wins.
                </li>
                <li>
                  B shown first: <strong>{PAIR.ba.toUpperCase()}</strong> wins.
                </li>
              </ul>
              <p className="mt-1 flex items-start gap-2 font-semibold">
                <TriangleAlert aria-hidden className="mt-0.5 size-4 shrink-0" />
                Position bias: the verdict changed with the order, in {SWAP.flips} of {SWAP.total} pairs.
              </p>
            </div>
          )}
        </div>
      )}
    </AnimFrame>
  );
}
