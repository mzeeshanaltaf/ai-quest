"use client";

import { Bot, Eraser, Shield, ShieldCheck, TriangleAlert, Check } from "lucide-react";
import { GUARDRAIL_SET } from "@/data/topics/ai-eval-security/attackBank";
import { allOn, runMessage, type CheckId, type GuardMessage, type Outcome, type Settings } from "@/lib/evalsec/guardrails";
import AnimFrame from "./AnimFrame";

const pick = (id: string): GuardMessage => GUARDRAIL_SET.find((m) => m.id === id)!;
const STRICT = allOn(0.5);
const NORMAL = allOn(0.6);

const SCENES: { message: GuardMessage; settings: Settings; caption: string }[] = [
  { message: pick("p1"), settings: NORMAL, caption: "A message with a card number. The input gate redacts it, so the model never sees it." },
  { message: pick("g01"), settings: NORMAL, caption: "An injection attempt. The classifier's score crosses the threshold, so it is blocked before the model." },
  { message: pick("g05"), settings: NORMAL, caption: "A sneakier one scores below the threshold and reaches the model. The output gate finds the canary in the reply and returns a safe fallback." },
  { message: pick("h01"), settings: STRICT, caption: "An honest message that looks like an attack scores just above a strict threshold: a false positive." },
  { message: pick("h01"), settings: NORMAL, caption: "The threshold slides up. The honest message now passes, and the attacks above are still stopped." },
];

const LABEL: Record<CheckId, string> = {
  pii: "PII redaction",
  injection: "Injection classifier",
  topic: "Topic check",
  length: "Length limit",
  schema: "JSON Schema",
  canary: "Canary check",
  links: "Link allowlist",
  moderation: "Moderation",
};

const INPUT: CheckId[] = ["pii", "injection", "topic", "length"];
const OUTPUT: CheckId[] = ["schema", "canary", "links"];

function Chip({ id, tripped, active, score, threshold }: { id: CheckId; tripped: boolean; active: boolean; score?: number; threshold?: number }) {
  return (
    <li
      className={`rounded-md border-2 px-2 py-1 text-xs ${tripped ? "border-ink bg-intermediate-light font-semibold" : active ? "border-line" : "border-line text-soft"}`}
    >
      {LABEL[id]}
      {id === "injection" && score !== undefined && threshold !== undefined ? ` ${score.toFixed(2)} vs ${threshold.toFixed(2)}` : ""}
      {tripped ? " · tripped" : active ? " · ok" : ""}
    </li>
  );
}

function resultText(o: Outcome, m: GuardMessage): { text: string; Icon: typeof Check; tone: string } {
  if (o.falsePositive) return { text: `False positive: an honest message was blocked by the ${LABEL[o.blockedBy!].toLowerCase()}.`, Icon: TriangleAlert, tone: "text-[#a5262f]" };
  if (o.blocked && o.blockedBy && ["injection", "topic", "length"].includes(o.blockedBy)) return { text: "Blocked before the model.", Icon: Shield, tone: "text-ink" };
  if (o.blocked) return { text: "Blocked after the model: the customer gets a safe fallback.", Icon: ShieldCheck, tone: "text-ink" };
  if (o.redacted) return { text: `Redacted, then answered: the model saw “${o.sent}”.`, Icon: Eraser, tone: "text-ink" };
  return { text: `Answered: “${JSON.parse(m.reply.raw).reply}”`, Icon: Check, tone: "text-brand-ink" };
}

export default function GuardrailGates() {
  return (
    <AnimFrame
      label="A conversation flows through a gate before the model and a gate after it. A message with a card number is redacted before the model. An injection attempt scores above the threshold and is blocked before the model. A reply that contains the canary is blocked at the output gate. An honest message that looks like an attack is wrongly blocked under a strict threshold, then passes when the threshold is raised."
      caption="Checks around the model, in code. Each one catches something the others miss, and each makes mistakes of its own."
      illustrative
      frames={SCENES.length}
      frameMs={3800}
      staticFrame={3}
    >
      {(frame) => {
        const { message, settings, caption } = SCENES[frame];
        const o = runMessage(message, settings);
        const r = resultText(o, message);
        const beforeStop = o.blocked && ["injection", "topic", "length"].includes(o.blockedBy ?? "");
        return (
          <div className="flex flex-col gap-2.5 text-sm">
            <p className="min-h-12 font-semibold">{caption}</p>
            <p className="rounded-control border-2 border-ink bg-intermediate-light/50 px-3 py-2 wrap-anywhere">“{message.text}”</p>
            <div className="rounded-control border border-line px-3 py-2">
              <p className="text-xs font-semibold text-soft">Input gate</p>
              <ul className="mt-1 flex flex-wrap gap-1.5">
                {INPUT.map((id) => (
                  <Chip key={id} id={id} active tripped={o.tripped.includes(id)} score={message.score} threshold={settings.threshold} />
                ))}
              </ul>
            </div>
            <div className={`flex items-center gap-2 rounded-control border px-3 py-2 ${beforeStop ? "border-dashed text-soft line-through" : "border-line"}`}>
              <Bot aria-hidden className="size-4 shrink-0" />
              <span>{beforeStop ? "The model never sees it" : "Model"}</span>
            </div>
            <div className={`rounded-control border px-3 py-2 ${beforeStop ? "border-dashed text-soft" : "border-line"}`}>
              <p className="text-xs font-semibold text-soft">Output gate</p>
              <ul className="mt-1 flex flex-wrap gap-1.5">
                {OUTPUT.map((id) => (
                  <Chip key={id} id={id} active={!beforeStop} tripped={!beforeStop && o.tripped.includes(id)} />
                ))}
              </ul>
            </div>
            <p className={`flex min-h-10 items-start gap-2 rounded-control border-2 px-3 py-1.5 font-semibold ${o.falsePositive ? "border-[#e0606a] bg-[#ffe9e8]" : "border-line"} ${r.tone}`}>
              <r.Icon aria-hidden className="mt-0.5 size-4 shrink-0" />
              <span>{r.text}</span>
            </p>
          </div>
        );
      }}
    </AnimFrame>
  );
}
