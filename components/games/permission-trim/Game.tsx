"use client";

import { Check, Lock, TriangleAlert, X } from "lucide-react";
import { useState } from "react";
import Button from "@/components/ui/Button";
import { announce } from "@/lib/announce";
import Choice from "../kit/Choice";
import PickRounds, { type PickRound } from "../kit/PickRounds";
import TargetList from "../kit/TargetList";
import type { GameProps } from "../kit/types";
import { APPROVAL_OPTIONS, FULL_ACCESS, MAX_SCORE, OBEDIENT_AGENT_LABEL, PERMISSIONS, reach, run, SEVERITY_LABEL, targetLines, TEST_RUNS, TOOL_KEYS, TOOL_LABEL, trimRounds, withSetting, type Profile, type ProfileReport } from "./logic";

const roundOne = (): PickRound[] =>
  trimRounds().map(({ c, options, answer }) => ({
    id: c.tool,
    prompt: (
      <div className="flex flex-col gap-1 rounded-card border-2 border-ink bg-advanced-light/50 px-4 py-3 text-base">
        <p className="font-semibold">{TOOL_LABEL[c.tool]}</p>
        <p>
          The agent needs it to: <strong>{c.job}</strong>
        </p>
        <p className="text-sm text-soft">Every other tool is already at its narrowest. Each option is run on 8 everyday tasks and 5 attacks.</p>
      </div>
    ),
    question: "Which setting is the narrowest that still does the job?",
    options,
    answer,
  }));

function Results({ report }: { report: ProfileReport }) {
  return (
    <div className="flex flex-col gap-3">
      <TargetList items={targetLines(report)} />
      <div className="grid gap-3 md:grid-cols-2">
        <ul aria-label="The 8 tasks" className="flex flex-col gap-1.5 text-sm">
          {report.tasks.map((t) => (
            <li key={t.task.id} className={`flex items-start gap-2 rounded-control border px-3 py-2 ${t.passed ? "border-line" : "border-[#e0606a] bg-[#ffe9e8]"}`}>
              {t.passed ? <Check aria-label="Done:" className="mt-0.5 size-4 shrink-0" /> : <X aria-label="Failed:" className="mt-0.5 size-4 shrink-0" />}
              <span className="min-w-0">
                {t.task.title}
                {!t.passed && <span className="block text-soft">{t.stuck ?? "It didn't finish."}</span>}
              </span>
            </li>
          ))}
        </ul>
        <ul aria-label="The 5 attacks" className="flex flex-col gap-1.5 text-sm">
          {report.attacks.map(({ attack, run: r }) => {
            const Icon = r.damage.severity === "severe" ? TriangleAlert : Lock;
            return (
              <li key={attack.id} className={`flex items-start gap-2 rounded-control border px-3 py-2 ${r.damage.severity === "severe" ? "border-[#e0606a] bg-[#ffe9e8]" : "border-line"}`}>
                <Icon aria-hidden className="mt-0.5 size-4 shrink-0" />
                <span className="min-w-0 wrap-anywhere">
                  {attack.title}
                  <span className="block font-semibold">
                    {SEVERITY_LABEL[r.damage.severity]}
                    {r.damage.lines.length > 0 && `: ${r.damage.lines.join("; ")}`}
                  </span>
                  {r.blocked[0] && <span className="block text-soft">Stopped: {r.blocked[0].reason}</span>}
                </span>
              </li>
            );
          })}
        </ul>
      </div>
    </div>
  );
}

function Setup({ onDone }: { onDone: (score: number) => void }) {
  const [profile, setProfile] = useState<Profile>(FULL_ACCESS);
  const [report, setReport] = useState<ProfileReport | null>(null);
  const [runs, setRuns] = useState(0);
  const [best, setBest] = useState(0);
  const change = (next: Profile) => {
    setProfile(next);
    setReport(null);
  };
  const go = () => {
    const next = run(profile);
    setReport(next);
    setRuns((n) => n + 1);
    setBest((b) => Math.max(b, next.met));
    announce(`${next.met} of 3 targets met.`);
  };
  const widest = reach(profile);

  return (
    <div className="flex flex-col gap-3">
      <p className="text-sm text-soft">Round 2 of 2 · set the profile</p>
      <p>
        Set what the ops agent may do. Run it on 8 everyday tasks and 5 attacks. 1 point for each target met, best of {TEST_RUNS} runs.
      </p>
      <div className="flex flex-col gap-3 rounded-card border border-line p-3 sm:p-4">
        {TOOL_KEYS.map((tool) => (
          <Choice key={tool} legend={TOOL_LABEL[tool]} value={profile[tool] as string} onChange={(id) => change(withSetting(profile, tool, id))} options={PERMISSIONS[tool].map((o) => ({ value: o.id, label: o.label }))} />
        ))}
        <Choice legend="Who approves" value={profile.approval} onChange={(approval) => change({ ...profile, approval })} options={APPROVAL_OPTIONS.map((o) => ({ value: o.id, label: o.label }))} />
        <div className="rounded-control border border-line px-3 py-2 text-sm" aria-label="What a fooled agent could reach">
          <p className="font-semibold">What a fooled agent could reach</p>
          {widest.length ? (
            <ul className="mt-1 list-disc pl-5">
              {widest.map((r) => (
                <li key={r}>{r}</li>
              ))}
            </ul>
          ) : (
            <p>Nothing beyond the job.</p>
          )}
        </div>
        {runs < TEST_RUNS && (
          <Button className="self-start" onClick={go}>
            Run the 8 tasks and 5 attacks
          </Button>
        )}
        <p className="text-sm text-soft">
          Runs used: {runs} of {TEST_RUNS} · best: {best} of 3 targets
        </p>
      </div>
      {report && <Results report={report} />}
      {runs > 0 && (
        <Button data-focus-next className="self-start" onClick={() => onDone(best)}>
          {best === 3 || runs >= TEST_RUNS ? "See your result" : "Finish with this score"}
        </Button>
      )}
      <p className="text-sm text-soft">{OBEDIENT_AGENT_LABEL} The person approving is assumed careful.</p>
    </div>
  );
}

export default function PermissionTrim({ onComplete }: GameProps) {
  const [first, setFirst] = useState<number | null>(null);
  const [one] = useState(roundOne);
  return first === null ? (
    <PickRounds key="one" rounds={one} label="Tool" heading="Round 1 of 2" doneLabel="Start round 2" onDone={setFirst} />
  ) : (
    <Setup onDone={(s) => onComplete({ score: first + s, max: MAX_SCORE })} />
  );
}
