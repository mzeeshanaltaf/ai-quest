"use client";

import { FileText, Lock, User } from "lucide-react";
import AnimFrame from "./AnimFrame";
import { CHUNK_COUNT, CUSTOMER_QUESTION, STAFF_ANSWER, STAFF_HITS, STAFF_QUESTION, STRUCK } from "./knowledgeData";

/** The roadmap's pipeline, in order. */
const STAGES = ["Admin", "Upload", "Ingestion", "Vector DB", "User chat", "Retrieval", "LLM", "Answer + citations"];

/** Which stage each frame lights. */
const AT = [1, 2, 3, 4, 5, 6, 7, 4, 5, 7];
const FRAMES = AT.length;

const box = "rounded-control border px-3 py-2 text-[14px] leading-snug";

function Panel({ frame }: { frame: number }) {
  if (frame <= 2)
    return (
      <div className={`${box} border-line-strong`}>
        <p className="flex items-center gap-1.5 font-semibold">
          <FileText className="size-4" />
          Staff expense policy
        </p>
        <p className="mt-1 text-soft">
          {frame === 0
            ? "An admin uploads it, and marks it for staff."
            : frame === 1
              ? "Ingestion reads it, cuts it by section and adds metadata to each chunk."
              : `Its chunks are embedded and stored, beside a keyword index. ${CHUNK_COUNT} chunks in all.`}
        </p>
      </div>
    );

  if (frame <= 6)
    return (
      <div className="flex flex-col gap-2">
        <p className={`${box} border-2 border-ink bg-intermediate-light/50`}>
          <span className="flex items-center gap-1.5 text-xs font-semibold">
            <User className="size-3.5" />A member of staff
          </span>
          “{STAFF_QUESTION}”
        </p>
        {frame >= 4 && (
          <ul className="flex flex-col gap-1">
            {STAFF_HITS.map((hit, i) => (
              <li key={hit.item.id} className={`${box} border-line py-1`}>
                <span className="mr-1.5 font-mono">[{i + 1}]</span>
                {hit.item.meta.title} · {hit.item.section}
              </li>
            ))}
          </ul>
        )}
        {frame >= 5 && (
          <p className={`${box} border-brand-dark bg-brand-light/50`}>
            {frame === 5 ? "The model reads the question and the two sources…" : STAFF_ANSWER}
            {frame >= 6 && (
              <span className="ml-1 font-mono underline decoration-brand-ink underline-offset-4">[1] [2]</span>
            )}
          </p>
        )}
      </div>
    );

  return (
    <div className="flex flex-col gap-2">
      <p className={`${box} border-2 border-ink bg-intermediate-light/50`}>
        <span className="flex items-center gap-1.5 text-xs font-semibold">
          <User className="size-3.5" />A customer
        </span>
        “{CUSTOMER_QUESTION}”
      </p>
      {frame >= 8 && (
        <>
          <p className="rounded bg-mist px-2 py-1 font-mono text-xs">access = public, from the session</p>
          <ul className="flex flex-col gap-1">
            {STRUCK.map((hit) => (
              <li key={hit.item.id} className={`${box} flex items-center gap-1.5 border-line py-1`}>
                <Lock className="size-3.5 shrink-0 text-[#a5262f]" />
                <span className="min-w-0 text-soft line-through">
                  {hit.item.meta.title} · {hit.item.section}
                </span>
                <span className="shrink-0 font-semibold">({hit.item.meta.access})</span>
              </li>
            ))}
          </ul>
        </>
      )}
      {frame >= 9 && <p className={`${box} border-line-strong bg-mist`}>I couldn&apos;t find that in our help documents.</p>}
    </div>
  );
}

export default function KnowledgePipeline() {
  return (
    <AnimFrame
      label="The pipeline in eight boxes. An admin uploads the expense policy, which is ingested into the vector database. A staff member's question is answered with two citations. A customer asks about pay: the access filter removes the restricted chunks before the search, and the answer is that nothing was found."
      caption="One pipeline, two users. The filter from the session decides what the search can see."
      frames={FRAMES}
      staticFrame={FRAMES - 1}
      frameMs={(f) => (f === FRAMES - 1 || f === 6 ? 3800 : 2200)}
    >
      {(frame) => (
        <div className="flex flex-col gap-3">
          <ol className="grid grid-cols-4 gap-1.5">
            {STAGES.map((stage, i) => (
              <li
                key={stage}
                className={`flex min-h-12 items-center justify-center rounded-control border-2 px-1 py-1 text-center text-xs leading-tight ${
                  i === AT[frame] ? "border-ink bg-brand-light font-semibold" : "border-line"
                }`}
              >
                {i + 1}. {stage}
              </li>
            ))}
          </ol>
          <div className="min-h-56">
            <Panel frame={frame} />
          </div>
        </div>
      )}
    </AnimFrame>
  );
}
