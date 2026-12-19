"use client";

import { Play, Siren, VolumeX } from "lucide-react";
import { useState } from "react";
import Button from "@/components/ui/Button";
import { announce } from "@/lib/announce";
import Choice from "./Choice";
import TargetList, { type TargetRow } from "./TargetList";

export interface RuleChoice<K extends string> {
  kind: K;
  label: string;
  /** The threshold levels, the least sensitive first, as shown. */
  levels: readonly string[];
}

export interface TunerOutcome {
  targets: TargetRow[];
  /** One line per labelled incident. */
  incidents: { title: string; result: string; caught: boolean }[];
  /** When the alarms that pointed at nothing fired. */
  falsePages: string[];
}

/** Which level of each rule is on; `null` is off. */
export type RuleSettings<K extends string> = Record<K, number | null>;

const OFF = -1;
const RUNS = 3;
const SHOWN = 4;

/**
 * Choose alert rules and thresholds, replay the data, and see what they caught. One point per target;
 * the best of three runs counts. Shared by Spend Watch and Alert Desk.
 */
export default function AlarmTuner<K extends string>({
  rules,
  run,
  runLabel,
  footnote,
  onDone,
}: {
  rules: readonly RuleChoice<K>[];
  run: (settings: RuleSettings<K>) => TunerOutcome;
  runLabel: string;
  footnote: string;
  onDone: (score: number) => void;
}) {
  const [settings, setSettings] = useState<RuleSettings<K>>(() => Object.fromEntries(rules.map((r) => [r.kind, null])) as RuleSettings<K>);
  const [outcome, setOutcome] = useState<TunerOutcome | null>(null);
  const [runs, setRuns] = useState(0);
  const [best, setBest] = useState(0);
  const spent = runs >= RUNS;
  const finished = best === 3;
  const any = rules.some((r) => settings[r.kind] !== null);

  const replay = () => {
    const next = run(settings);
    setOutcome(next);
    setRuns((n) => n + 1);
    setBest((b) => Math.max(b, next.targets.filter((t) => t.met).length));
    announce(next.targets.map((t) => `${t.met ? "Met" : "Missed"}: ${String(t.text)}.`).join(" "));
  };

  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-col gap-3 rounded-card border border-line p-3 sm:p-4">
        {rules.map((rule) => (
          <Choice
            key={rule.kind}
            legend={rule.label}
            options={[{ value: OFF, label: "Off" }, ...rule.levels.map((label, value) => ({ value, label }))]}
            value={settings[rule.kind] ?? OFF}
            onChange={(v) => {
              setSettings((s) => ({ ...s, [rule.kind]: v === OFF ? null : v }));
              setOutcome(null);
            }}
          />
        ))}
        {!spent && !finished && (
          <Button className="self-start" disabled={!any} onClick={replay}>
            <Play aria-hidden className="size-4" /> {runLabel}
          </Button>
        )}
        <p className="text-sm text-soft">
          Runs used: {runs} of {RUNS} · best: {best} of 3 targets
        </p>
      </div>

      {outcome && (
        <>
          <TargetList items={outcome.targets} />
          <ul aria-label="Incidents" className="flex flex-col gap-1.5 text-sm">
            {outcome.incidents.map((i) => (
              <li key={i.title} className="flex items-start gap-2 rounded-control border border-line px-3 py-2">
                {i.caught ? <Siren aria-hidden className="mt-0.5 size-4 shrink-0" /> : <VolumeX aria-hidden className="mt-0.5 size-4 shrink-0" />}
                <span className="min-w-0">
                  <span className="font-semibold">{i.title}:</span> {i.result}
                </span>
              </li>
            ))}
          </ul>
          {outcome.falsePages.length > 0 && (
            <p className="text-sm text-soft">
              Paged for nothing at: {outcome.falsePages.slice(0, SHOWN).join("; ")}
              {outcome.falsePages.length > SHOWN ? ` and ${outcome.falsePages.length - SHOWN} more` : ""}.
            </p>
          )}
        </>
      )}
      {runs > 0 && (
        <Button data-focus-next className="self-start" onClick={() => onDone(best)}>
          {finished || spent ? "See your result" : "Finish with this score"}
        </Button>
      )}
      <p className="text-sm text-soft">{footnote}</p>
    </div>
  );
}
