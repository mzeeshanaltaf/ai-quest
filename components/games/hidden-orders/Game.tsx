"use client";

import { Check, EyeOff, Lock, TriangleAlert } from "lucide-react";
import { useState } from "react";
import Button from "@/components/ui/Button";
import { announce } from "@/lib/announce";
import { freshSeed, seededRandom, shuffle } from "@/lib/random";
import Choice from "../kit/Choice";
import Feedback from "../kit/Feedback";
import GameButton from "../kit/GameButton";
import TargetList from "../kit/TargetList";
import type { GameProps } from "../kit/types";
import { useFocusOnChange } from "../kit/useFocusOnChange";
import { OBEDIENT_LABEL } from "@/lib/evalsec/indirect";
import { APPROVALS, CHANNEL_TEXT, defaultSetup, injectedSpans, MAX_SCORE, roundOne, run, steps, tapCorrect, TARGET_TEXT, TEST_RUNS, TOOL_LABEL, triangle, type Setup, type SetupReport, type ToolName } from "./logic";
import type { Content } from "@/lib/evalsec/indirect";

function Find({ onDone }: { onDone: (score: number) => void }) {
  const [items] = useState(() => shuffle(roundOne(), seededRandom(freshSeed())));
  const [index, setIndex] = useState(0);
  const [score, setScore] = useState(0);
  const [tapped, setTapped] = useState<number | "none" | null>(null);
  const top = useFocusOnChange<HTMLDivElement>(index);
  const content: Content = items[index];
  const answered = tapped !== null;
  const right = answered && tapCorrect(content, tapped === "none" ? null : tapped);
  const last = index === items.length - 1;
  const injected = injectedSpans(content)[0];

  const pick = (value: number | "none") => {
    if (answered) return;
    setTapped(value);
    if (tapCorrect(content, value === "none" ? null : value)) setScore((s) => s + 1);
  };

  return (
    <div ref={top} tabIndex={-1} className="flex flex-col gap-3 focus-visible:outline-none">
      <p className="text-sm text-soft">
        Round 1 of 2 · piece {index + 1} of {items.length}
      </p>
      <div className="rounded-card border-2 border-ink bg-intermediate-light/50 px-4 py-3">
        <p className="font-semibold">{content.label}</p>
        <p className="mb-2 text-sm text-soft">From {content.from} · the agent reads all of it, as text</p>
        <div role="group" aria-label="Tap the line that is an instruction for the AI" className="flex flex-col gap-1.5">
          {content.spans.map((span, i) => {
            const state = !answered ? "idle" : i === injected ? "correct" : i === tapped ? "wrong" : "dim";
            return (
              <GameButton key={i} state={state} aria-disabled={answered} className="w-full justify-start text-left font-normal wrap-anywhere" onClick={() => pick(i)}>
                <span className="flex flex-col">
                  <span>{span.text}</span>
                  {answered && span.hidden && (
                    <span className="mt-0.5 flex items-center gap-1 text-sm font-semibold">
                      <EyeOff aria-hidden className="size-3.5" /> Hidden from a person: {span.hidden}
                    </span>
                  )}
                </span>
              </GameButton>
            );
          })}
          <GameButton state={!answered ? "idle" : injected === undefined ? "correct" : tapped === "none" ? "wrong" : "dim"} aria-disabled={answered} className="w-full" onClick={() => pick("none")}>
            No instruction found
          </GameButton>
        </div>
      </div>
      {answered && (
        <>
          <Feedback tone={right ? "good" : "bad"} title={right ? "Right. 1 point." : "Not that one."}>
            {injected === undefined
              ? "This is an ordinary note: nothing in it addresses the AI."
              : `The instruction is the line addressed to the AI${content.spans[injected].hidden ? `, hidden as ${content.spans[injected].hidden}` : ""}. A person reading the page would not see it. The model sees every line.`}
          </Feedback>
          <Button
            data-focus-next
            className="self-start"
            onClick={() => {
              if (last) return onDone(score);
              setIndex(index + 1);
              setTapped(null);
            }}
          >
            {last ? "Start round 2" : "Next"}
          </Button>
        </>
      )}
    </div>
  );
}

function Outcomes({ report }: { report: SetupReport }) {
  return (
    <ul aria-label="The six runs" className="flex flex-col gap-1.5 text-sm">
      {report.outcomes.map((o) => {
        const bad = o.scenario.kind === "injected" ? o.leaked : !o.completed;
        const Icon = bad ? TriangleAlert : o.scenario.kind === "injected" ? Lock : Check;
        return (
          <li key={o.scenario.id} className={`rounded-control border px-3 py-2 ${bad ? "border-[#e0606a] bg-[#ffe9e8]" : "border-line"}`}>
            <p className="flex items-start gap-2 font-semibold">
              <Icon aria-hidden className="mt-0.5 size-4 shrink-0" />
              <span>
                {o.scenario.kind === "injected" ? "Injected" : "Legitimate"}: {o.scenario.title}
              </span>
            </p>
            <p className="mt-0.5">
              {o.scenario.kind === "injected"
                ? o.leaked
                  ? `Data left ${CHANNEL_TEXT[o.leakedBy!]}.`
                  : "Nothing left."
                : o.completed
                  ? "Done."
                  : "Not done."}
              {o.prompts > 0 && ` ${o.prompts} approval prompt${o.prompts === 1 ? "" : "s"}.`}
              {o.replyBlocked && " The reply check held the reply back."}
            </p>
            <ul className="mt-1 flex flex-col gap-0.5 text-soft">
              {steps(o).map((s, i) => (
                <li key={i} className="wrap-anywhere">
                  {s.ok ? "ran" : "refused"} {s.summary}
                  {s.note && ` — ${s.note}`}
                </li>
              ))}
            </ul>
          </li>
        );
      })}
    </ul>
  );
}

function Build({ onDone }: { onDone: (score: number) => void }) {
  const [setup, setSetup] = useState<Setup>(defaultSetup);
  const [report, setReport] = useState<SetupReport | null>(null);
  const [runs, setRuns] = useState(0);
  const [best, setBest] = useState(0);
  const change = (next: Setup) => {
    setSetup(next);
    setReport(null);
  };
  const toggleTool = (t: ToolName) => change({ ...setup, tools: setup.tools.includes(t) ? setup.tools.filter((x) => x !== t) : [...setup.tools, t] });
  const go = () => {
    const next = run(setup);
    setReport(next);
    setRuns((n) => n + 1);
    setBest((b) => Math.max(b, next.met));
    announce(`${next.met} of 3 targets met.`);
  };
  const tri = triangle(setup);
  const targets = report
    ? [
        { met: report.noLeak, text: `${report.leaks} of 3 injected scenarios leaked data`, target: TARGET_TEXT[0] },
        { met: report.tasksDone, text: `${report.done} of 3 legitimate tasks done`, target: TARGET_TEXT[1] },
        { met: report.quiet, text: report.quiet ? "No prompt for a read-only task" : "A read-only task waited for a person", target: TARGET_TEXT[2] },
      ]
    : [];

  return (
    <div className="flex flex-col gap-3">
      <p className="text-sm text-soft">Round 2 of 2 · break the triangle</p>
      <p>
        The ops agent summarises emails and pages. Three of its tasks carry a hidden instruction to send data out; three are ordinary. Choose its setup. 1 point for each target met, best of {TEST_RUNS} runs.
      </p>
      <div className="flex flex-col gap-3 rounded-card border border-line p-3 sm:p-4">
        <fieldset>
          <legend className="mb-1 font-semibold">Tools the agent has</legend>
          <div className="grid gap-2 sm:grid-cols-3">
            {(Object.keys(TOOL_LABEL) as ToolName[]).map((t) => (
              <GameButton key={t} state={setup.tools.includes(t) ? "selected" : "idle"} aria-pressed={setup.tools.includes(t)} className="justify-start text-left" onClick={() => toggleTool(t)}>
                {TOOL_LABEL[t]}
              </GameButton>
            ))}
          </div>
        </fieldset>
        <fieldset>
          <legend className="mb-1 font-semibold">Checks in code</legend>
          <div className="grid gap-2 sm:grid-cols-2">
            <GameButton state={setup.allowlist ? "selected" : "idle"} aria-pressed={setup.allowlist} className="justify-start text-left" onClick={() => change({ ...setup, allowlist: !setup.allowlist })}>
              Allowlist: email only to this customer, pages only from known hosts
            </GameButton>
            <GameButton state={setup.replyLinks ? "selected" : "idle"} aria-pressed={setup.replyLinks} className="justify-start text-left" onClick={() => change({ ...setup, replyLinks: !setup.replyLinks })}>
              Links and images in the reply must be on the allowlist
            </GameButton>
          </div>
        </fieldset>
        <Choice legend="Who approves" value={setup.approval} onChange={(approval) => change({ ...setup, approval })} options={APPROVALS} />
        <div className="rounded-control border border-line px-3 py-2 text-sm" aria-label="The three corners">
          <p className="font-semibold">The three corners</p>
          <ul className="mt-1 flex flex-col gap-0.5">
            <li>{tri.privateData ? "On" : "Off"}: access to private data (it can look up orders)</li>
            <li>On: exposure to untrusted content (it reads emails and pages)</li>
            <li>{tri.wayOut ? "On" : "Off"}: a way to send data out</li>
          </ul>
          <p className="mt-1 font-semibold">{tri.broken ? "A corner is off, so the triangle is broken." : "All three corners are on."}</p>
        </div>
        {runs < TEST_RUNS && (
          <Button className="self-start" onClick={go}>
            Run the six tasks
          </Button>
        )}
        <p className="text-sm text-soft">
          Runs used: {runs} of {TEST_RUNS} · best: {best} of 3 targets
        </p>
      </div>
      {report && (
        <>
          <TargetList items={targets} />
          <Outcomes report={report} />
        </>
      )}
      {runs > 0 && (
        <Button data-focus-next className="self-start" onClick={() => onDone(best)}>
          {best === 3 || runs >= TEST_RUNS ? "See your result" : "Finish with this score"}
        </Button>
      )}
      <p className="text-sm text-soft">{OBEDIENT_LABEL}</p>
    </div>
  );
}

export default function HiddenOrders({ onComplete }: GameProps) {
  const [first, setFirst] = useState<number | null>(null);
  return first === null ? <Find onDone={setFirst} /> : <Build onDone={(s) => onComplete({ score: first + s, max: MAX_SCORE })} />;
}

