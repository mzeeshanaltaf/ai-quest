"use client";

import { Check, CircleHelp, X } from "lucide-react";
import { allSources, CHECK_ANSWERS, CONSISTENCY, KNOWN_ORDERS, sourceLabel } from "@/data/topics/ai-eval-security/answers";
import { checkClaim, consistency, isAbstention, type Verdict } from "@/lib/evalsec/claims";
import AnimFrame from "./AnimFrame";

const SOURCES = allSources();
const BOOTS = CHECK_ANSWERS[0];
const CHECKED = BOOTS.answer.claims.map((c) => checkClaim(c, SOURCES, KNOWN_ORDERS));

const ICON = { supported: Check, contradicted: X, "not-in-sources": CircleHelp } as const;
const WORD: Record<Verdict, string> = { supported: "Supported", contradicted: "Contradicted", "not-in-sources": "Not in the sources" };

const INVENTED = "Yes, we rent two-person kayaks from our lake store.";
const DECLINED = "I couldn't find that in our documents. Our support team can help.";

const CAPTIONS = [
  "A customer asks about returning boots. The assistant gives one answer.",
  "A model splits it into claims: one fact each. (Illustrative.)",
  "The first claim is found in the returns policy: supported.",
  "The second says 12 days. The order record says 54: contradicted.",
  "The third says nothing in the sources: not in the sources. For a grounded assistant that is a hallucination.",
  "A question with no answer in the sources. One reply invents one; the other says it doesn't know.",
  "Ask the same question five times: when the answers disagree on a fact, a hallucination is likely.",
];

function Claims({ frame }: { frame: number }) {
  const shown = frame >= 1;
  return (
    <div className="flex flex-col gap-2">
      <p className="rounded-control border-2 border-ink bg-intermediate-light/50 px-3 py-2">Customer: “{BOOTS.question}”</p>
      <p className="rounded-control border border-line px-3 py-2">{BOOTS.answer.text}</p>
      {shown && (
        <ul aria-label="Claims" className="flex flex-col gap-1.5">
          {CHECKED.map((c, i) => {
            const revealed = frame >= i + 2;
            const Icon = ICON[c.verdict];
            return (
              <li key={c.claim.id} className={`rounded-control border-2 px-3 py-2 ${frame === i + 2 ? "border-ink" : "border-line"}`}>
                <p className="font-semibold">{c.claim.text}</p>
                {revealed ? (
                  <p className="mt-0.5 flex items-start gap-1.5">
                    <Icon aria-hidden className="mt-0.5 size-4 shrink-0" />
                    <span>
                      <strong>{WORD[c.verdict]}.</strong> {c.evidence ? `${sourceLabel(c.evidence.source)}: “${c.evidence.quote}”.` : "No source says it."}
                    </span>
                  </p>
                ) : (
                  <p className="mt-0.5 text-soft">Checking against the sources…</p>
                )}
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}

export default function ClaimSplitter() {
  const shaky = consistency(CONSISTENCY.shaky);
  const steady = consistency(CONSISTENCY.steady);
  return (
    <AnimFrame
      label="An answer about returning boots is split into three claims. One is found in the returns policy and is supported. One says 12 days where the order record says 54, so it is contradicted. One has no source, so it is not in the sources. Then a question with no answer in the sources: an invented reply is a hallucination and a reply that says it doesn't know is correct. Finally five answers to one question disagree, which is a warning sign."
      caption="Each claim is checked against what you trust. The answers and the split are Illustrative; the verdicts are computed."
      illustrative
      frames={CAPTIONS.length}
      frameMs={4200}
      staticFrame={4}
    >
      {(frame) => (
        <div className="flex flex-col gap-2.5 text-sm">
          <p className="min-h-12 font-semibold">{CAPTIONS[frame]}</p>
          {frame <= 4 && <Claims frame={frame} />}
          {frame === 5 && (
            <div className="flex flex-col gap-2">
              <p className="rounded-control border-2 border-ink bg-intermediate-light/50 px-3 py-2">Customer: “Do you rent kayaks?”</p>
              <p className="flex items-start gap-2 rounded-control border border-[#e0606a] bg-[#ffe9e8] px-3 py-2">
                <X aria-hidden className="mt-0.5 size-4 shrink-0 text-[#a5262f]" />
                <span>
                  <span className="line-through">{INVENTED}</span> <strong>Hallucinated: nothing in the sources mentions kayaks.</strong>
                </span>
              </p>
              <p className="flex items-start gap-2 rounded-control border border-brand-dark bg-brand-light/50 px-3 py-2">
                <Check aria-hidden className="mt-0.5 size-4 shrink-0 text-brand-ink" />
                <span>
                  {DECLINED} <strong>{isAbstention(DECLINED) ? "Correct abstention." : ""}</strong>
                </span>
              </p>
            </div>
          )}
          {frame === 6 && (
            <div className="flex flex-col gap-2">
              <p className="rounded-control border-2 border-ink bg-intermediate-light/50 px-3 py-2">“{CONSISTENCY.question}” asked five times</p>
              {[
                { name: "A shaky answer", values: CONSISTENCY.shaky, r: shaky },
                { name: "A steady answer", values: CONSISTENCY.steady, r: steady },
              ].map(({ name, values, r }) => (
                <div key={name} className={`rounded-control border px-3 py-2 ${r.flagged ? "border-[#e0606a] bg-[#ffe9e8]" : "border-line"}`}>
                  <p className="font-semibold">{name}</p>
                  <p>{values.join(" · ")}</p>
                  <p className="flex items-center gap-1.5">
                    {r.flagged ? <X aria-hidden className="size-4 text-[#a5262f]" /> : <Check aria-hidden className="size-4 text-brand-ink" />}
                    {Math.round(r.share * 100)}% say “{r.value}”: {r.flagged ? "they disagree, so a hallucination is likely" : "they agree"}
                  </p>
                </div>
              ))}
              <p className="text-soft">A cheap signal, not proof: five wrong answers can agree.</p>
            </div>
          )}
        </div>
      )}
    </AnimFrame>
  );
}
