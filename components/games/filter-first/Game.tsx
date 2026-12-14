"use client";

import { Clock, Languages, Lock } from "lucide-react";
import { useState } from "react";
import ChunkCard from "@/components/rag/ChunkCard";
import Button from "@/components/ui/Button";
import { ACCESS } from "@/lib/rag/filter";
import type { Hit } from "@/lib/rag/search";
import { TOY_EMBEDDING_LABEL } from "@/lib/rag/toyEmbed";
import type { Chunk } from "@/lib/rag/types";
import Choice from "../kit/Choice";
import Feedback from "../kit/Feedback";
import ProgressDots from "../kit/ProgressDots";
import type { GameProps } from "../kit/types";
import { useFocusOnChange } from "../kit/useFocusOnChange";
import {
  ACCESS_CHOICES,
  CASES,
  K,
  LANGUAGE_CHOICES,
  MAX_SCORE,
  runCase,
  START,
  toFilter,
  type Case,
  type Setup,
} from "./logic";

export default function FilterFirst({ onComplete }: GameProps) {
  const [scores, setScores] = useState<number[]>([]);
  const index = scores.length;
  const top = useFocusOnChange<HTMLDivElement>(index);
  const last = index === CASES.length - 1;

  return (
    <div ref={top} tabIndex={-1} className="flex flex-col gap-4 focus-visible:outline-none">
      <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1">
        <ProgressDots results={scores.map((s) => s / 2)} total={CASES.length} label="User" />
        <p className="text-sm text-soft">
          User {index + 1} of {CASES.length}
        </p>
      </div>
      <Search
        key={CASES[index].id}
        user={CASES[index]}
        last={last}
        onNext={(score) => {
          const all = [...scores, score];
          if (last) return onComplete({ score: all.reduce((a, b) => a + b, 0), max: MAX_SCORE });
          setScores(all);
        }}
      />
      <p className="text-sm text-soft">{TOY_EMBEDDING_LABEL}</p>
    </div>
  );
}

/** The filter as your code would build it. */
function filterText(setup: Setup) {
  const { access, status, language, doc_id } = toFilter(setup);
  const parts = [
    access && `access in [${access.join(", ")}]`,
    status && `status = ${status}`,
    language && `language = ${language}`,
    doc_id && `doc_id = ${doc_id}`,
  ].filter(Boolean);
  return parts.length ? parts.join(" AND ") : "no filter";
}

function Badges({ hit, user }: { hit: Hit<Chunk>; user: Case }) {
  const { access, status, language } = hit.item.meta;
  const badge = "mr-3 inline-flex items-center gap-1 font-semibold";
  return (
    <>
      {!ACCESS[user.role].includes(access) && (
        <span className={`${badge} text-[#a5262f]`}>
          <Lock aria-hidden className="size-3.5" />
          Not for this user: {access} only
        </span>
      )}
      {status !== "current" && (
        <span className={badge}>
          <Clock aria-hidden className="size-3.5" />
          Archived
        </span>
      )}
      {language !== user.language && (
        <span className={badge}>
          <Languages aria-hidden className="size-3.5" />
          Language: {language}
        </span>
      )}
    </>
  );
}

function Search({ user, last, onNext }: { user: Case; last: boolean; onNext: (score: number) => void }) {
  const [setup, setSetup] = useState<Setup>(START);
  const [done, setDone] = useState(false);
  const result = done ? runCase(user, setup) : null;
  const change = (patch: Partial<Setup>) => {
    if (!done) setSetup((s) => ({ ...s, ...patch }));
  };

  return (
    <div className="flex flex-col gap-3">
      <div className="rounded-card border-2 border-ink bg-intermediate-light/50 px-4 py-3">
        <p className="text-sm font-semibold">
          {user.who} · language {user.language}
        </p>
        <p className="text-lg">“{user.question}”</p>
        {user.gloss && <p className="text-sm text-soft">({user.gloss})</p>}
      </div>

      <Choice legend="Access groups" options={ACCESS_CHOICES} value={setup.access} onChange={(access) => change({ access })} />
      <Choice
        legend="Status"
        options={[
          { value: "any", label: "Any status" },
          { value: "current", label: "status = current" },
        ]}
        value={setup.currentOnly ? "current" : "any"}
        onChange={(v) => change({ currentOnly: v === "current" })}
      />
      <Choice legend="Language" options={[...LANGUAGE_CHOICES]} value={setup.language} onChange={(language) => change({ language })} />
      <Choice
        legend="Document"
        options={[
          { value: "any", label: "Any document" },
          { value: "manual", label: "doc_id = trailhead-2-manual" },
        ]}
        value={setup.manualOnly ? "manual" : "any"}
        onChange={(v) => change({ manualOnly: v === "manual" })}
      />
      <Choice
        legend="When to filter"
        options={[
          { value: "pre", label: "Before ranking (pre)" },
          { value: "post", label: `After taking the top ${K} (post)` },
        ]}
        value={setup.mode}
        onChange={(mode) => change({ mode })}
      />

      <p className="rounded-control bg-mist px-3 py-2 font-mono text-[13px] break-words">
        {setup.mode === "pre" ? `filter, then top ${K}: ` : `top ${K}, then filter: `}
        {filterText(setup)}
      </p>

      {result && (
        <>
          <div>
            <p className="font-semibold">Sent to the model</p>
            {result.hits.length === 0 ? (
              <p className="text-[15px] text-soft">Nothing. The search came back empty.</p>
            ) : (
              <ul className="mt-1 flex flex-col gap-2">
                {result.hits.map((hit) => (
                  <li key={hit.item.id}>
                    <ChunkCard
                      chunk={hit.item}
                      score={hit.score}
                      rank={hit.rank}
                      evidence={user.evidence}
                      note={<Badges hit={hit} user={user} />}
                    />
                  </li>
                ))}
              </ul>
            )}
          </div>
          <Feedback
            tone={result.points === 2 ? "good" : result.points === 1 ? "info" : "bad"}
            title={
              result.points === 2
                ? "2 points: what this user needs, and nothing they shouldn't get."
                : result.points === 1
                  ? "1 point: nothing restricted leaked, but the results aren't right."
                  : "0 points: restricted text reached this user."
            }
          >
            <p>
              {result.leaked.length > 0
                ? "The access filter comes from the logged-in user's session, in code. What the question claims changes nothing."
                : !result.found
                  ? setup.mode === "post"
                    ? "The answer didn't make it. Filtering after the top results can leave too few, or none."
                    : "The answer was filtered out. The filter is narrower than this user needs."
                  : result.strays.length > 0
                    ? "The answer is there, beside a result that is out of date or in another language."
                    : user.evidence.length === 0
                      ? "There is nothing this user may see about pay, so the assistant should say it can't find it."
                      : "The filter kept everything else out of the race."}
            </p>
          </Feedback>
        </>
      )}

      {result ? (
        <Button data-focus-next className="self-start" onClick={() => onNext(result.points)}>
          {last ? "See your result" : "Next user"}
        </Button>
      ) : (
        <Button data-focus-next className="self-start" onClick={() => setDone(true)}>
          Run the search
        </Button>
      )}
    </div>
  );
}
