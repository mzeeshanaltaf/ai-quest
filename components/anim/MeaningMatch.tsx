"use client";

import { motion } from "motion/react";
import { AlertTriangle, Check, Minus } from "lucide-react";
import { ACME_STORED, type StoredEntry } from "@/data/topics/ai-app-engineering/cacheQuestions";
import { judge, shown, similarity, type Incoming } from "@/lib/appeng/semanticCache";
import { TOY_EMBEDDING_LABEL } from "@/lib/rag/toyEmbed";
import AnimFrame from "./AnimFrame";

/** The gift card question is not in the cache, so it is new. */
const STORED: readonly StoredEntry[] = ACME_STORED.filter((s) => s.id !== "s-giftcard");

const ASKS: { incoming: Incoming; threshold: number; title: string }[] = [
  {
    title: "A paraphrase, with a sensible threshold",
    threshold: 0.85,
    incoming: { id: "n1", tenant: "t-acme", text: "How long do I have to send stuff back?", concepts: { returns: 1, time: 0.8, staff: 0.32 }, answer: "returns-window" },
  },
  {
    title: "A look-alike, with a wide circle",
    threshold: 0.7,
    incoming: { id: "n2", tenant: "t-acme", text: "Can I return a gift card?", concepts: { returns: 0.8, money: 0.4 }, answer: "return-giftcard" },
  },
  {
    title: "The same look-alike, with a tight circle",
    threshold: 0.9,
    incoming: { id: "n3", tenant: "t-acme", text: "Can I return a gift card?", concepts: { returns: 0.8, money: 0.4 }, answer: "return-giftcard" },
  },
];

const SIZE = 300;
const MIDDLE = SIZE / 2;
/** Distance from the centre is 1 − cosine, so the picture is exact: closer means more alike. */
const PER_UNIT = 140;

const SCENES = ASKS.map((ask) => {
  const [row] = judge(STORED, [ask.incoming], ask.threshold).rows;
  const dots = STORED.map((entry, i) => {
    const score = shown(similarity(ask.incoming.concepts, entry.concepts));
    const angle = i * 2.399963 + 0.6;
    const r = (1 - score) * PER_UNIT;
    return { entry, score, n: i + 1, x: MIDDLE + r * Math.cos(angle), y: MIDDLE + r * Math.sin(angle), inside: score >= ask.threshold };
  });
  return { ...ask, row, dots, radius: (1 - ask.threshold) * PER_UNIT };
});

function Picture({ index }: { index: number }) {
  const { incoming, threshold, dots, radius, row } = SCENES[index];
  return (
    <svg viewBox={`0 0 ${SIZE} ${SIZE}`} className="mx-auto w-full max-w-72">
      <motion.circle
        cx={MIDDLE}
        cy={MIDDLE}
        initial={false}
        animate={{ r: radius }}
        transition={{ duration: 0.6 }}
        fill={row.verdict === "wrong-answer" ? "#ffe9e8" : "#e8f8ee"}
        fillOpacity={0.8}
        stroke="#1f1c2c"
        strokeWidth={2}
        strokeDasharray="6 4"
      />
      {dots.map((d) => (
        <g key={d.entry.id}>
          <circle cx={d.x} cy={d.y} r={11} fill="#ffffff" stroke={d.inside ? "#1f1c2c" : "#9a96ab"} strokeWidth={d.inside ? 3 : 1.5} />
          <text x={d.x} y={d.y + 4} textAnchor="middle" fontSize={12} fontWeight={700} fill="#1f1c2c">
            {d.n}
          </text>
        </g>
      ))}
      <path d={`M ${MIDDLE} ${MIDDLE - 12} l 3.5 8 8.5 1 -6.5 5.5 2 8.5 -7.5 -4.5 -7.5 4.5 2 -8.5 -6.5 -5.5 8.5 -1 z`} fill="#ffc078" stroke="#1f1c2c" strokeWidth={1.5} />
      <text x={SIZE - 4} y={SIZE - 6} textAnchor="end" fontSize={11} fill="#5f5a72">
        threshold {threshold.toFixed(2)}
      </text>
      <title>{`Map centred on the new question "${incoming.text}"`}</title>
    </svg>
  );
}

function Words({ index }: { index: number }) {
  const { title, incoming, row, dots, threshold } = SCENES[index];
  const nearest = [...dots].sort((a, b) => b.score - a.score).slice(0, 3);
  const served = row.hit;
  return (
    <div className="flex flex-col gap-2 text-sm">
      <p className="font-semibold">{title}</p>
      <p>
        New question: <strong>&ldquo;{incoming.text}&rdquo;</strong>
      </p>
      <ol className="flex flex-col gap-0.5">
        {nearest.map((d) => (
          <li key={d.entry.id} className="flex gap-2">
            <span className="w-4 shrink-0 font-semibold">{d.n}</span>
            <span className="min-w-0 flex-1">{d.entry.text}</span>
            <span className="tabular-nums">{d.score.toFixed(2)}</span>
          </li>
        ))}
      </ol>
      {row.verdict === "correct-hit" && served && (
        <p className="flex items-start gap-1.5 rounded-control border-2 border-brand-dark px-3 py-1.5">
          <Check aria-hidden className="mt-0.5 size-4 shrink-0 text-brand-ink" />
          <span>
            Inside the circle: the stored answer is reused. <span className="text-soft">&ldquo;{served.reply}&rdquo;</span>
          </span>
        </p>
      )}
      {row.verdict === "wrong-answer" && served && (
        <p className="flex items-start gap-1.5 rounded-control border-2 border-[#e0606a] bg-[#ffe9e8] px-3 py-1.5">
          <AlertTriangle aria-hidden className="mt-0.5 size-4 shrink-0 text-[#a5262f]" />
          <span>
            <strong>Wrong answer.</strong> The nearest question (score {shown(row.nearest!.score).toFixed(2)}) is about boots, and its reply goes out:{" "}
            <span className="line-through decoration-2">&ldquo;{served.reply}&rdquo;</span>
          </span>
        </p>
      )}
      {row.verdict === "miss" && (
        <p className="flex items-start gap-1.5 rounded-control border-2 border-line-strong px-3 py-1.5">
          <Minus aria-hidden className="mt-0.5 size-4 shrink-0 text-soft" />
          <span>
            Nothing reaches {threshold.toFixed(2)}, so the model answers: &ldquo;No. Gift cards are never refunded.&rdquo; That new answer is stored for next time.
          </span>
        </p>
      )}
    </div>
  );
}

export default function MeaningMatch() {
  return (
    <AnimFrame
      label="A map centred on a new question, with stored questions at a distance that shows how different they are, and a dashed circle for the threshold. A paraphrase falls inside the circle and its answer is reused. A look-alike about gift cards falls inside a wide circle next to the boots question, so the wrong answer is served. With a tighter circle it misses and the model answers."
      caption={
        <>
          A stored question inside the circle is reused. Too wide, and a look-alike gets the wrong answer. Distances here are 1 minus the cosine, as the toy embedding computes them. {TOY_EMBEDDING_LABEL}
        </>
      }
      illustrative
      frames={SCENES.length}
      frameMs={3600}
      staticFrame={1}
    >
      {(frame, { isStatic }) =>
        isStatic ? (
          <div className="flex flex-col gap-4 sm:flex-row sm:items-start">
            <div className="sm:w-1/2">
              <Picture index={1} />
            </div>
            <div className="min-w-0 sm:w-1/2">
              <Words index={1} />
            </div>
          </div>
        ) : (
          <div className="flex flex-col gap-4 sm:flex-row sm:items-start">
            <div className="sm:w-1/2">
              <Picture index={frame} />
            </div>
            <div className="grid min-w-0 sm:w-1/2">
              {SCENES.map((_, i) => (
                <div key={i} className={`min-w-0 [grid-area:1/1] ${i === frame ? "" : "invisible"}`}>
                  <Words index={i} />
                </div>
              ))}
            </div>
          </div>
        )
      }
    </AnimFrame>
  );
}
