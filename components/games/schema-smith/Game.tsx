"use client";

import { Check, X } from "lucide-react";
import { useId, useState } from "react";
import Button from "@/components/ui/Button";
import CodeBlock from "@/components/ui/CodeBlock";
import Feedback from "../kit/Feedback";
import GameButton from "../kit/GameButton";
import ProgressDots from "../kit/ProgressDots";
import type { GameProps } from "../kit/types";
import { useFocusOnChange } from "../kit/useFocusOnChange";
import { ROUNDS, TYPES, type Round, type Setting } from "./config";
import { blank, buildSchema, MAX_SCORE, runRound } from "./logic";

export default function SchemaSmith({ onComplete }: GameProps) {
  const [scores, setScores] = useState<number[]>([]);
  const [index, setIndex] = useState(0);
  const top = useFocusOnChange<HTMLDivElement>(index);
  const last = index === ROUNDS.length - 1;

  return (
    <div ref={top} tabIndex={-1} className="flex flex-col gap-4 focus-visible:outline-none">
      <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1">
        <ProgressDots results={scores.map((s) => s / 3)} total={ROUNDS.length} />
        <p className="text-sm text-soft">
          Round {index + 1} of {ROUNDS.length} · a subset of JSON Schema
        </p>
      </div>
      <Forge
        key={ROUNDS[index].id}
        round={ROUNDS[index]}
        last={last}
        onNext={(score) => {
          const all = [...scores, score];
          if (last) return onComplete({ score: all.reduce((a, b) => a + b, 0), max: MAX_SCORE });
          setScores(all);
          setIndex(index + 1);
        }}
      />
    </div>
  );
}

function Forge({ round, last, onNext }: { round: Round; last: boolean; onNext: (score: number) => void }) {
  const [settings, setSettings] = useState(() => blank(round));
  const [ran, setRan] = useState(false);
  const outcome = ran ? runRound(round, settings) : null;

  const change = (path: string, patch: Partial<Setting>) => {
    if (ran) return;
    setSettings((s) => ({ ...s, fields: { ...s.fields, [path]: { ...s.fields[path], ...patch } } }));
  };

  return (
    <>
      <div>
        <p className="text-lg font-semibold">{round.title}</p>
        <p>Set up the schema so that it accepts every good reply and rejects every bad one.</p>
        <ul className="mt-2 list-disc rounded-control bg-mist py-2 pr-3 pl-8 text-base">
          {round.brief.map((line) => (
            <li key={line} className="break-words">
              {line}
            </li>
          ))}
        </ul>
      </div>

      <div className="flex flex-col gap-2">
        {round.fields.map((field) => (
          <FieldCard
            key={field.path}
            path={field.path}
            choices={field.choices}
            nullable={round.nullable}
            setting={settings.fields[field.path]}
            locked={ran}
            onChange={(patch) => change(field.path, patch)}
          />
        ))}
        <GameButton
          state={settings.forbidExtra ? "selected" : "idle"}
          aria-pressed={settings.forbidExtra}
          aria-disabled={ran}
          onClick={() => !ran && setSettings((s) => ({ ...s, forbidExtra: !s.forbidExtra }))}
        >
          Forbid extra fields (additionalProperties: false)
        </GameButton>
      </div>

      <details className="rounded-control border border-line px-3">
        <summary className="min-h-11 cursor-pointer content-center font-semibold">Your schema as JSON</summary>
        <div className="pb-3">
          <CodeBlock label="Schema" code={JSON.stringify(buildSchema(round, settings), null, 2)} />
        </div>
      </details>

      {!outcome ? (
        <Button className="self-start" onClick={() => setRan(true)}>
          Run {round.samples.length} replies against it
        </Button>
      ) : (
        <>
          <ol className="flex flex-col gap-2">
            {outcome.results.map((result, i) => (
              <li
                key={i}
                className={`rounded-control border px-3 py-2 ${result.right ? "border-brand-dark bg-brand-light/30" : "border-[#e0606a] bg-[#ffe9e8]"}`}
              >
                <p className="font-mono text-[13px] break-all">{JSON.stringify(round.samples[i].value)}</p>
                <p className="mt-1 flex items-start gap-1.5 text-sm font-semibold">
                  {result.right ? (
                    <Check aria-label="Handled right:" className="mt-0.5 size-4 shrink-0 text-brand-ink" />
                  ) : (
                    <X aria-label="Handled wrong:" className="mt-0.5 size-4 shrink-0 text-[#a5262f]" />
                  )}
                  <span>
                    {round.samples[i].good ? "Good reply" : "Bad reply"}, {result.accepted ? "accepted" : "rejected"}
                  </span>
                </p>
                {result.message && <p className="text-sm break-words">{result.message}</p>}
              </li>
            ))}
          </ol>
          <Feedback
            tone={outcome.score === 3 ? "good" : outcome.score ? "info" : "bad"}
            title={`${outcome.score} of 3 points. ${outcome.results.filter((r) => r.right).length} of ${round.samples.length} replies handled right.`}
          >
            {outcome.score < 3 && <p>Each reply your schema got wrong costs a point. Compare it with the brief.</p>}
          </Feedback>
          <Button data-focus-next className="self-start" onClick={() => onNext(outcome.score)}>
            {last ? "See your result" : "Next round"}
          </Button>
        </>
      )}
    </>
  );
}

function FieldCard({
  path,
  choices,
  nullable,
  setting,
  locked,
  onChange,
}: {
  path: string;
  choices?: readonly string[];
  nullable?: boolean;
  setting: Setting;
  locked: boolean;
  onChange: (patch: Partial<Setting>) => void;
}) {
  const id = useId();
  return (
    <fieldset className="min-w-0 rounded-control border border-line px-3 pt-1 pb-3">
      <legend className="px-1 font-mono text-sm font-semibold break-all">{path}</legend>
      <div className="flex flex-wrap items-center gap-2">
        <label htmlFor={id} className="text-sm text-soft">
          type
        </label>
        <select
          id={id}
          aria-label={`Type of ${path}`}
          value={setting.type}
          disabled={locked}
          onChange={(e) => onChange({ type: e.target.value as Setting["type"] })}
          className="min-h-11 rounded-control border-2 border-line bg-white px-2 text-base"
        >
          <option value="">any</option>
          {TYPES.map((type) => (
            <option key={type} value={type}>
              {type}
            </option>
          ))}
        </select>
        <Toggle on={setting.required} locked={locked} label={`${path} required`} onClick={() => onChange({ required: !setting.required })}>
          required
        </Toggle>
        {nullable && (
          <Toggle on={setting.nullable} locked={locked} label={`${path} or null`} onClick={() => onChange({ nullable: !setting.nullable })}>
            or null
          </Toggle>
        )}
      </div>
      {choices && (
        <div role="group" aria-label={`Allowed values of ${path}`} className="mt-2 flex flex-wrap items-center gap-2">
          <span className="text-sm text-soft">enum</span>
          {choices.map((choice) => {
            const on = setting.enum.includes(choice);
            return (
              <Toggle
                key={choice}
                on={on}
                locked={locked}
                onClick={() => onChange({ enum: on ? setting.enum.filter((v) => v !== choice) : choices.filter((v) => v === choice || setting.enum.includes(v)) })}
              >
                {choice}
              </Toggle>
            );
          })}
        </div>
      )}
    </fieldset>
  );
}

function Toggle({
  on,
  locked,
  label,
  onClick,
  children,
}: {
  on: boolean;
  locked: boolean;
  label?: string;
  onClick: () => void;
  children: string;
}) {
  return (
    <button
      type="button"
      aria-pressed={on}
      aria-label={label}
      aria-disabled={locked}
      onClick={() => !locked && onClick()}
      className={`flex min-h-11 items-center gap-1.5 rounded-control border-2 px-3 text-sm font-semibold break-all aria-disabled:cursor-default ${
        on ? "border-ink bg-ink text-white" : "border-line bg-white hover:border-line-strong"
      }`}
    >
      {on && <Check aria-hidden className="size-4 shrink-0" />}
      {children}
    </button>
  );
}
