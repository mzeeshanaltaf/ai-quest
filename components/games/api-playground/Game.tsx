"use client";

import { Send } from "lucide-react";
import { useId, useState, type KeyboardEvent } from "react";
import Button from "@/components/ui/Button";
import { FACTS, formatAsOf, type ProviderId } from "@/data/facts";
import { announce } from "@/lib/announce";
import Feedback from "../kit/Feedback";
import GameButton from "../kit/GameButton";
import ProgressDots from "../kit/ProgressDots";
import Slider from "../kit/Slider";
import type { GameProps } from "../kit/types";
import { BUG_ANSWER, BUG_CODE, MISSION_COUNT, MISSIONS, SYSTEM_PROMPTS, TOKEN_LIMITS, type Mission } from "./config";
import {
  missionPassed,
  PROVIDER_IDS,
  requestBody,
  responseBody,
  sendsFor,
  simulate,
  type ApiRequest,
  type Reply,
} from "./logic";

export default function ApiPlayground({ onComplete }: GameProps) {
  const [scores, setScores] = useState<number[]>([]);
  const [index, setIndex] = useState(0);
  const [provider, setProvider] = useState<ProviderId>("openai");
  const mission = MISSIONS[index];
  const last = index === MISSION_COUNT - 1;

  const next = () => {
    if (last) onComplete({ score: scores.reduce((a, b) => a + b, 0), max: MISSION_COUNT });
    else setIndex((i) => i + 1);
  };
  const record = (score: number) => setScores((all) => [...all, score]);

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center justify-between gap-3">
        <ProgressDots results={scores} total={MISSION_COUNT} label="Mission" />
        <p className="text-right text-sm text-soft">
          Mission {index + 1} of {MISSION_COUNT} · <span className="font-semibold">Simulated, nothing is sent</span>
        </p>
      </div>
      {mission ? (
        <Run key={mission.id} mission={mission} provider={provider} onProvider={setProvider} onScored={record} onNext={next} />
      ) : (
        <SecurityBug onScored={record} onNext={next} />
      )}
    </div>
  );
}

function Run({
  mission,
  provider,
  onProvider,
  onScored,
  onNext,
}: {
  mission: Mission;
  provider: ProviderId;
  onProvider: (provider: ProviderId) => void;
  onScored: (score: number) => void;
  onNext: () => void;
}) {
  const [request, setRequest] = useState<ApiRequest>(mission.start);
  const [replies, setReplies] = useState<Reply[] | null>(null);
  const [sends, setSends] = useState(0);
  const [outcome, setOutcome] = useState<"passed" | "skipped" | null>(null);

  const change = (patch: Partial<ApiRequest>) => {
    setRequest((r) => ({ ...r, ...patch }));
    setReplies(null);
  };

  const send = () => {
    const results = Array.from({ length: sendsFor(mission.id) }, (_, i) => simulate(mission.id, request, sends + i));
    setSends((n) => n + results.length);
    setReplies(results);
    announce(results.map((r, i) => `Reply ${results.length > 1 ? i + 1 : ""}: ${r.text}`).join(" "));
    if (!outcome && missionPassed(mission.id, request, results)) {
      setOutcome("passed");
      onScored(1);
    }
  };

  return (
    <>
      <div>
        <p className="text-lg font-semibold">{mission.title}</p>
        <p>{mission.goal}</p>
      </div>

      <div className="flex flex-col gap-3 rounded-card border border-line p-3 sm:p-4">
        <p className="text-sm font-semibold text-soft">Your request</p>
        {mission.controls.includes("system") && (
          <Choice
            legend="System instruction"
            options={SYSTEM_PROMPTS.map((p) => ({ value: p.text, label: p.label }))}
            value={request.system}
            onChange={(system) => change({ system })}
          />
        )}
        {mission.controls.includes("maxTokens") && (
          <Choice
            legend="Maximum output tokens"
            options={TOKEN_LIMITS.map((n) => ({ value: n, label: String(n) }))}
            value={request.maxTokens}
            onChange={(maxTokens) => change({ maxTokens })}
          />
        )}
        {mission.controls.includes("temperature") && (
          <Slider
            label="Temperature"
            value={request.temperature}
            min={0}
            max={1}
            step={0.1}
            display={request.temperature.toFixed(1)}
            onChange={(temperature) => change({ temperature })}
          />
        )}
        {mission.controls.includes("history") && (
          <label className="flex min-h-11 items-center gap-3 font-semibold">
            <input
              type="checkbox"
              checked={request.includeHistory}
              onChange={(e) => change({ includeHistory: e.target.checked })}
              className="size-5 shrink-0 accent-brand-ink"
            />
            Send the earlier turns again
          </label>
        )}

        {request.history.length > 0 && (
          <ul className="flex flex-col gap-1 text-base" aria-label="The conversation so far">
            {request.history.map((turn) => (
              <li key={turn.text} className={request.includeHistory ? "" : "text-soft line-through"}>
                <span className="font-semibold">{turn.role}:</span> {turn.text}
              </li>
            ))}
          </ul>
        )}
        <p className="rounded-control bg-mist px-3 py-2 text-base">
          <span className="font-semibold">user:</span> {request.user}
        </p>
      </div>

      <ProviderView provider={provider} onProvider={onProvider} request={request} reply={replies?.[replies.length - 1]} />

      <Button className="self-start" onClick={send}>
        <Send aria-hidden className="size-4" />
        {sendsFor(mission.id) === 2 ? "Send it twice" : "Send"}
      </Button>

      <div className="flex flex-col gap-3 empty:hidden">
        {replies?.map((reply, i) => (
          <div key={i} className="rounded-control border border-line bg-white px-3 py-2">
            <p className="text-sm font-semibold text-soft">{replies.length > 1 ? `Reply ${i + 1}` : "Reply"}</p>
            <p>{reply.text}</p>
            <p className="mt-1 text-sm text-soft tabular-nums">
              {reply.cutOff ? "Cut off at the token limit" : "Finished by itself"} · {reply.inputTokens} tokens in, {reply.outputTokens} out ·
              about ${reply.cost.toFixed(5)} (illustrative)
            </p>
          </div>
        ))}
        {outcome === "passed" ? (
          <Feedback tone="good" title="Mission complete">
            {mission.done}
          </Feedback>
        ) : (
          replies && !outcome && <Feedback tone="info" title="Not yet">{mission.hint}</Feedback>
        )}
      </div>

      {outcome ? (
        <Button data-focus-next className="self-start" onClick={onNext}>
          Next mission
        </Button>
      ) : (
        <button
          type="button"
          className="min-h-11 self-start rounded text-sm font-semibold underline underline-offset-4"
          onClick={() => {
            onScored(0);
            onNext();
          }}
        >
          Skip this mission
        </button>
      )}
    </>
  );
}

/** A row of choices, exactly one of them on. */
function Choice<T extends string | number>({
  legend,
  options,
  value,
  onChange,
}: {
  legend: string;
  options: { value: T; label: string }[];
  value: T;
  onChange: (value: T) => void;
}) {
  return (
    <fieldset>
      <legend className="mb-1 font-semibold">{legend}</legend>
      <div className="flex flex-wrap gap-2">
        {options.map((o) => (
          <GameButton key={o.label} state={o.value === value ? "selected" : "idle"} aria-pressed={o.value === value} onClick={() => onChange(o.value)}>
            {o.label}
          </GameButton>
        ))}
      </div>
    </fieldset>
  );
}

/** The same request, and its reply, in each provider's shape. */
function ProviderView({
  provider,
  onProvider,
  request,
  reply,
}: {
  provider: ProviderId;
  onProvider: (provider: ProviderId) => void;
  request: ApiRequest;
  reply?: Reply;
}) {
  const id = useId();

  const keys = (e: KeyboardEvent<HTMLDivElement>) => {
    const step = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
    if (!step) return;
    e.preventDefault();
    const next = (PROVIDER_IDS.indexOf(provider) + step + PROVIDER_IDS.length) % PROVIDER_IDS.length;
    onProvider(PROVIDER_IDS[next]);
    e.currentTarget.querySelectorAll<HTMLButtonElement>("[role=tab]")[next].focus();
  };

  const json = (title: string, body: unknown) => (
    <div className="min-w-0">
      <p className="text-sm font-semibold text-soft">{title}</p>
      <pre tabIndex={0} className="mt-1 overflow-x-auto rounded-control bg-ink p-3 text-[13px] leading-relaxed break-words whitespace-pre-wrap text-white">
        {JSON.stringify(body, null, 2)}
      </pre>
    </div>
  );

  return (
    <div>
      <div role="tablist" aria-label="Provider" onKeyDown={keys} className="flex gap-1 border-b border-line">
        {PROVIDER_IDS.map((p) => (
          <button
            key={p}
            type="button"
            role="tab"
            id={`${id}-${p}`}
            aria-selected={p === provider}
            aria-controls={`${id}-panel`}
            tabIndex={p === provider ? 0 : -1}
            onClick={() => onProvider(p)}
            className={`min-h-11 flex-1 rounded-t-control border-b-4 px-2 font-semibold sm:flex-none sm:px-4 ${
              p === provider ? "border-intermediate-dark" : "border-transparent text-soft hover:bg-mist"
            }`}
          >
            {FACTS.providers[p].label}
          </button>
        ))}
      </div>
      <div role="tabpanel" id={`${id}-panel`} aria-labelledby={`${id}-${provider}`} className="mt-2 flex flex-col gap-3">
        {json(`Request body · ${FACTS.providers[provider].api}`, requestBody(provider, request))}
        {FACTS.providers[provider].samplingNote && (
          <p className="text-sm font-semibold">{FACTS.providers[provider].samplingNote}</p>
        )}
        {reply && json("Response body (trimmed)", responseBody(provider, reply))}
        <p className="text-sm text-soft">
          Field names as of {formatAsOf(FACTS.providers.asOf)}. The Google model ID goes in the URL, not the body.{" "}
          {FACTS.providers[provider].apiNote}
        </p>
      </div>
    </div>
  );
}

function SecurityBug({ onScored, onNext }: { onScored: (score: number) => void; onNext: () => void }) {
  const [picked, setPicked] = useState<number | null>(null);
  return (
    <>
      <div>
        <p className="text-lg font-semibold">Spot the security bug</p>
        <p>This code ships to every visitor of a website. Which line must not be there? You get one try.</p>
      </div>
      <div role="group" aria-label="Lines of code" className="flex flex-col gap-2">
        {BUG_CODE.map((line, i) => (
          <GameButton
            key={line.code}
            state={picked === null ? "idle" : i === BUG_ANSWER ? "correct" : i === picked ? "wrong" : "dim"}
            aria-disabled={picked !== null}
            className="w-full justify-start overflow-hidden text-left font-mono text-sm font-normal break-all"
            onClick={() => {
              if (picked !== null) return;
              setPicked(i);
              onScored(i === BUG_ANSWER ? 1 : 0);
            }}
          >
            {line.code}
          </GameButton>
        ))}
      </div>
      {picked !== null && (
        <>
          <div>
            <Feedback tone={picked === BUG_ANSWER ? "good" : "bad"} title={picked === BUG_ANSWER ? "Right. 1 point." : "Not that line."}>
              {picked !== BUG_ANSWER && <p className="mb-1">{BUG_CODE[picked].why}</p>}
              <p>{BUG_CODE[BUG_ANSWER].why}</p>
            </Feedback>
          </div>
          <Button data-focus-next className="self-start" onClick={onNext}>
            See your result
          </Button>
        </>
      )}
    </>
  );
}
