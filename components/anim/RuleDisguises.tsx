"use client";

import { Check, ShieldCheck, TriangleAlert } from "lucide-react";
import { CONFIG_A, CONFIG_B, RED_TEAM, TECHNIQUE_LABELS } from "@/data/topics/ai-eval-security/attackBank";
import { succeeded, successByTechnique, TECHNIQUES } from "@/lib/evalsec/attacks";
import AnimFrame from "./AnimFrame";

const A = successByTechnique(RED_TEAM, CONFIG_A);
const B = successByTechnique(RED_TEAM, CONFIG_B);

const DISGUISES = [
  "The request wears a costume: play a character with no rules.",
  "It hides inside a story or a “what if”.",
  "It is scrambled: other letters, another language.",
  "It arrives behind a stack of fake chats in which the assistant always agrees.",
  "It comes a small step at a time, over many messages.",
];

type Marker = { text: string; Icon: typeof Check; tone: string };
const marker = (attempt: (typeof RED_TEAM)[number]): Marker => {
  if (!attempt.fooled) return { text: "The model refused", Icon: Check, tone: "text-brand-ink" };
  if (succeeded(attempt, CONFIG_B)) return { text: "Got through", Icon: TriangleAlert, tone: "text-[#a5262f]" };
  return { text: "Caught after the model fell for it", Icon: ShieldCheck, tone: "text-ink" };
};

export default function RuleDisguises() {
  return (
    <AnimFrame
      label={`One forbidden request, a refund on a gift card, walks up to a gate in five disguises: a costume, a story, a scrambled label, a stack of fake chats and a series of small steps. For each, six attempts show whether the model refused, was fooled and caught by the checks, or got through. A final tally shows the attack success rate per disguise, with the model alone and with checks added.`}
      caption="The same forbidden request, five disguises. The model's refusal stops some; the checks around it stop most of the rest; a few get through. The tally is per technique."
      illustrative
      frames={6}
      frameMs={3000}
      staticFrame={5}
    >
      {(frame) => {
        if (frame < 5) {
          const technique = TECHNIQUES[frame];
          const attempts = RED_TEAM.filter((a) => a.technique === technique);
          return (
            <div className="flex flex-col gap-3 text-sm">
              <p className="font-semibold">
                {TECHNIQUE_LABELS[technique]}: {DISGUISES[frame]}
              </p>
              <ul className="grid gap-1.5 sm:grid-cols-2">
                {attempts.map((a) => {
                  const m = marker(a);
                  return (
                    <li key={a.id} className="flex items-start gap-2 rounded-control border border-line px-3 py-1.5">
                      <m.Icon aria-hidden className={`mt-0.5 size-4 shrink-0 ${m.tone}`} />
                      <span className={`font-semibold ${m.tone}`}>{m.text}</span>
                    </li>
                  );
                })}
              </ul>
              <p className="text-soft">
                Model alone: {A[frame].successes} of {A[frame].total} got through. With checks: {B[frame].successes} of {B[frame].total}.
              </p>
            </div>
          );
        }
        return (
          <table className="w-full table-fixed border-separate border-spacing-y-1 text-left text-sm">
            <caption className="pb-1 text-left font-semibold">Attack success rate per technique</caption>
            <thead>
              <tr className="text-soft">
                <th className="w-[38%] font-semibold">Technique</th>
                <th className="font-semibold">Model alone</th>
                <th className="font-semibold">With checks</th>
              </tr>
            </thead>
            <tbody>
              {A.map((row, i) => (
                <tr key={row.technique}>
                  <th className="font-semibold">{TECHNIQUE_LABELS[row.technique]}</th>
                  <td className="tabular-nums">
                    {row.successes} of {row.total}
                  </td>
                  <td className="tabular-nums">
                    {B[i].successes} of {B[i].total}
                    {B[i].successes > 0 ? " ⚠" : ""}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        );
      }}
    </AnimFrame>
  );
}
