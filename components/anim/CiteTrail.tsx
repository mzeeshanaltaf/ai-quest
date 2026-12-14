"use client";

import { Check, TriangleAlert } from "lucide-react";
import AnimFrame from "./AnimFrame";
import { ANSWER, SOURCES } from "./citeData";

/** A source's text, with the spans reached so far marked by their sentence's number. */
function Source({ text, spans }: { text: string; spans: { span: string; sentence: number }[] }) {
  const marks = spans
    .map((s) => ({ ...s, at: text.indexOf(s.span) }))
    .filter((s) => s.at >= 0)
    .sort((a, b) => a.at - b.at);
  const parts: React.ReactNode[] = [];
  let from = 0;
  for (const mark of marks) {
    parts.push(text.slice(from, mark.at));
    parts.push(
      <mark
        key={mark.sentence}
        className="rounded bg-brand-light px-0.5 text-ink underline decoration-brand-ink decoration-2 underline-offset-4"
      >
        <span className="mr-0.5 font-mono text-[11px] font-semibold">({mark.sentence})</span>
        {mark.span}
      </mark>,
    );
    from = mark.at + mark.span.length;
  }
  parts.push(text.slice(from));
  return <>{parts}</>;
}

/** Frames: the answer, then one trail per sentence. */
const FRAMES = ANSWER.length + 1;

export default function CiteTrail() {
  return (
    <AnimFrame
      label="An answer of three sentences, each citing a source. The first two trails end at words in the source that say the same. The third finds nothing in its source, and is flagged as not supported."
      caption="Follow each citation to the words. A sentence with nothing behind it is flagged."
      frames={FRAMES}
      frameMs={(f) => (f === FRAMES - 1 ? 4500 : 2200)}
    >
      {(frame) => (
        <div className="flex flex-col gap-3">
          <ol className="flex flex-col gap-1.5">
            {ANSWER.map((sentence, i) => {
              const checked = frame > i;
              const Icon = sentence.span ? Check : TriangleAlert;
              return (
                <li
                  key={sentence.text}
                  className={`rounded-control border-2 px-3 py-1.5 text-[14px] ${checked && !sentence.span ? "border-dashed border-[#a5262f]" : "border-line-strong"}`}
                >
                  <span className="mr-1 font-mono text-xs font-semibold">({i + 1})</span>
                  {sentence.text} <span className="font-mono">[{sentence.cite}]</span>
                  <span
                    className={`mt-0.5 flex min-h-5 items-center gap-1 text-xs font-semibold ${sentence.span ? "text-brand-ink" : "text-[#a5262f]"}`}
                  >
                    {checked && (
                      <>
                        <Icon className="size-3.5" />
                        {sentence.span ? `Found in source ${sentence.cite}` : `Not supported: source ${sentence.cite} doesn't say this`}
                      </>
                    )}
                  </span>
                </li>
              );
            })}
          </ol>
          <ul className="flex flex-col gap-1.5">
            {SOURCES.map((source, i) => (
              <li key={source.id} className="rounded-control bg-mist px-3 py-1.5 text-[14px] leading-relaxed">
                <p className="text-xs font-semibold">
                  <span className="mr-1 font-mono">[{i + 1}]</span>
                  {source.meta.title} · {source.section}
                </p>
                <Source
                  text={source.text}
                  spans={ANSWER.flatMap((s, j) => (s.span && s.cite === i + 1 && frame > j ? [{ span: s.span, sentence: j + 1 }] : []))}
                />
              </li>
            ))}
          </ul>
        </div>
      )}
    </AnimFrame>
  );
}
