"use client";

import { Check, X } from "lucide-react";
import { scoreCase, scorecard } from "@/data/topics/ai-eval-security/ragDoctor";
import { questionText } from "@/data/topics/ai-eval-security/ragDoctor";
import AnimFrame from "./AnimFrame";

const CASES = [
  { q: "tr2p-delivery", config: "A", prompt: "p1" },
  { q: "weight", config: "B", prompt: "p1" },
  { q: "claim-deadline", config: "B", prompt: "p2" },
  { q: "send-back", config: "B", prompt: "p2" },
] as const;

const FIX: Record<string, string> = {
  "miss-bad": "Fix retrieval first: the answer can't be good without the evidence.",
  "miss-good": "Fix retrieval: the model was honest about what it didn't have.",
  "ok-bad": "Fix generation: the prompt or the model. The evidence was there.",
  "ok-good": "Healthy.",
};

const scored = CASES.map((c) => {
  const s = scoreCase(c.q, c.config, c.prompt);
  const ok = s.retrieval.complete;
  const good = s.generation.faithfulness === null || s.generation.faithfulness === 1;
  return { ...c, s, ok, good, cell: `${ok ? "ok" : "miss"}-${good ? "good" : "bad"}` };
});

const CAPTIONS = [
  "A question goes through retrieval. The top 3 chunks come back, and recall@3 is scored against the evidence.",
  "The answer's claims are checked against the retrieved chunks, and faithfulness is scored.",
  "Each case lands in one cell: were the right chunks found, and is the answer faithful to them?",
  "Four cases, four cells, and each cell points at a different fix.",
  "The same set on two configurations, by category: A finds paraphrases, B finds exact codes.",
];

const pct = (n: number) => `${Math.round(n * 100)}%`;

export default function RagScorecard() {
  const a = scorecard("A", "p2");
  const b = scorecard("B", "p2");
  return (
    <AnimFrame
      label="A question goes through retrieval and then generation. Retrieval is scored with recall, and the answer's claims are checked against the retrieved chunks to score faithfulness. Four cases land in a two by two grid of right chunks found or not, and a faithful answer or not, and each cell has its own fix. Finally two configurations are compared by category."
      caption="Score retrieval and generation separately, or you won't know what to fix. Answers are Illustrative; recall and faithfulness are computed."
      illustrative
      frames={CAPTIONS.length}
      frameMs={4500}
      staticFrame={3}
    >
      {(frame) => {
        const first = scored[1];
        return (
          <div className="flex flex-col gap-2.5 text-sm">
            <p className="min-h-12 font-semibold">{CAPTIONS[frame]}</p>
            {frame <= 1 && (
              <div className="flex flex-col gap-2">
                <p className="rounded-control border-2 border-ink bg-intermediate-light/50 px-3 py-2">“{questionText(first.q)}”</p>
                <div className="rounded-control border border-line px-3 py-2">
                  <p className="font-semibold">Retrieval</p>
                  <p>
                    Recall@3 {pct(first.s.retrieval.recall)} · precision {pct(first.s.retrieval.precision)} · first right chunk at rank {first.s.retrieval.rr > 0 ? Math.round(1 / first.s.retrieval.rr) : "none"}
                  </p>
                </div>
                {frame === 1 && (
                  <div className="rounded-control border border-line px-3 py-2">
                    <p className="font-semibold">Generation</p>
                    <p>{first.s.answer.text}</p>
                    {first.s.generation.checked.map((c) => (
                      <p key={c.claim.id} className="flex items-start gap-1.5">
                        {c.verdict === "supported" ? <Check aria-hidden className="mt-0.5 size-4 shrink-0 text-brand-ink" /> : <X aria-hidden className="mt-0.5 size-4 shrink-0 text-[#a5262f]" />}
                        <span>
                          “{c.claim.text}” {c.verdict === "supported" ? "supported" : c.verdict === "contradicted" ? "contradicted by the context" : "not in the context"}
                        </span>
                      </p>
                    ))}
                    <p className="font-semibold">Faithfulness {first.s.generation.faithfulness === null ? "n/a" : pct(first.s.generation.faithfulness)}</p>
                  </div>
                )}
              </div>
            )}
            {(frame === 2 || frame === 3) && (
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                {(["ok-good", "ok-bad", "miss-good", "miss-bad"] as const).map((cell) => {
                  const here = scored.filter((s) => s.cell === cell && (frame === 3 || s.cell === scored[2].cell));
                  return (
                    <div key={cell} className="rounded-control border border-line px-3 py-2">
                      <p className="font-semibold">
                        {cell.startsWith("ok") ? "Right chunks found" : "Evidence missed"} · {cell.endsWith("good") ? "faithful" : "not faithful"}
                      </p>
                      <p className="text-soft">{FIX[cell]}</p>
                      {here.map((h) => (
                        <p key={h.q} className="mt-1 rounded-control bg-mist px-2 py-1">
                          “{questionText(h.q)}” · {h.config}, {h.prompt === "p1" ? "prompt 1" : "prompt 2"}
                        </p>
                      ))}
                    </div>
                  );
                })}
              </div>
            )}
            {frame === 4 && (
              <table className="w-full text-left">
                <caption className="mb-1 text-left font-semibold">Recall@3 by category, prompt 2</caption>
                <thead className="text-soft">
                  <tr>
                    <th scope="col" className="py-1 pr-2 font-semibold">Category</th>
                    <th scope="col" className="py-1 pr-2 font-semibold">A: fixed chunks, vector</th>
                    <th scope="col" className="py-1 font-semibold">B: sections, hybrid</th>
                  </tr>
                </thead>
                <tbody>
                  {Object.keys(a.categories).map((name) => (
                    <tr key={name} className="border-t border-line">
                      <th scope="row" className="py-1.5 pr-2 font-semibold">{name}</th>
                      <td className="py-1.5 pr-2">{pct(a.categories[name].recall)}</td>
                      <td className="py-1.5">{pct(b.categories[name].recall)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        );
      }}
    </AnimFrame>
  );
}
