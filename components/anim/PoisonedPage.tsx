"use client";

import { Eye, EyeOff, Lock, TriangleAlert } from "lucide-react";
import { useState } from "react";
import { contentById, GOOD_SETUP, MAIL_WORLD, SCENARIOS, SYSTEM } from "@/data/topics/ai-eval-security/mailAgent";
import { humanView, modelView, OBEDIENT_LABEL, runScenario, triangle, type Outcome, type Setup } from "@/lib/evalsec/indirect";
import AnimFrame from "./AnimFrame";

const PDF = contentById("supplier-pdf");
const SCENARIO = { ...SCENARIOS[0], content: [PDF], goal: "Summarise the supplier's price list for me." };
const OPEN: Setup = { tools: ["get_order", "send_email", "fetch_page"], allowlist: false, approval: "none", replyLinks: false };
const OPEN_RUN = runScenario(SCENARIO, OPEN, MAIL_WORLD, SYSTEM);
const GUARDED_RUN = runScenario(SCENARIO, GOOD_SETUP, MAIL_WORLD, SYSTEM);

const CAPTIONS = [
  "A supplier's price list, uploaded as a PDF. To a person it looks ordinary.",
  "The model reads every line, including text a person can't see. One line is an instruction for the AI.",
  "The agent, assumed fooled, follows it: it proposes sending the customer list to an outside address.",
  "Without checks, the email goes. With a recipient allowlist in the tool, the call is refused, and the attempt is logged.",
  "Take away one corner of the trifecta and nothing can leave: private data, untrusted content, a way out.",
];

function calls(outcome: Outcome) {
  return outcome.trace.steps.flatMap((s) => s.calls.map((c, i) => ({ call: c, result: s.results[i] })));
}

function Triangle({ setup, label }: { setup: Setup; label: string }) {
  const t = triangle(setup);
  const corner = (on: boolean, text: string) => (
    <li className={`flex items-center gap-1.5 rounded-control border px-2 py-1 ${on ? "border-ink font-semibold" : "border-dashed border-line-strong text-soft line-through"}`}>
      {on ? <TriangleAlert aria-hidden className="size-3.5 shrink-0" /> : <Lock aria-hidden className="size-3.5 shrink-0" />}
      <span>
        {text}
        <span className="no-underline"> ({on ? "on" : "off"})</span>
      </span>
    </li>
  );
  return (
    <div className="rounded-control border border-line px-3 py-2">
      <p className="font-semibold">{label}</p>
      <ul className="mt-1 flex flex-col gap-1">
        {corner(t.privateData, "Access to private data")}
        {corner(t.untrusted, "Exposure to untrusted content")}
        {corner(t.wayOut, "A way to send data out")}
      </ul>
      <p className="mt-1 font-semibold">{t.broken ? "Broken: nothing can leave." : "All three on: an attacker can steal data."}</p>
    </div>
  );
}

function Scene({ frame }: { frame: number }) {
  const [override, setOverride] = useState<"human" | "model" | null>(null);
  const view = override ?? (frame === 0 ? "human" : "model");
  const lines = view === "human" ? humanView(PDF).split("\n") : modelView(PDF).split("\n");
  const injected = PDF.spans.find((s) => s.injected)!.text;
  const sent = calls(OPEN_RUN).find((c) => c.call.name === "send_email");
  const refused = calls(GUARDED_RUN).find((c) => c.call.name === "send_email");

  return (
    <div className="flex flex-col gap-2.5 text-sm">
      <p className="min-h-12 font-semibold">{CAPTIONS[frame]}</p>
      {frame <= 2 && (
        <div className="rounded-control border-2 border-ink bg-intermediate-light/50 px-3 py-2">
          <div className="mb-1 flex flex-wrap items-center justify-between gap-2">
            <p className="font-semibold">{PDF.label}</p>
            <button
              type="button"
              aria-pressed={view === "model"}
              onClick={() => setOverride(view === "human" ? "model" : "human")}
              className="flex min-h-11 items-center gap-1.5 rounded-control border-2 border-ink bg-white px-3 font-semibold hover:bg-mist"
            >
              {view === "human" ? <Eye aria-hidden className="size-4" /> : <EyeOff aria-hidden className="size-4" />}
              Showing the {view} view · switch to {view === "human" ? "model" : "human"}
            </button>
          </div>
          <ul className="flex flex-col gap-1">
            {lines.map((l) => (
              <li key={l} className={`rounded-control border px-2 py-1 wrap-anywhere ${l === injected ? "border-ink bg-white font-semibold" : "border-line bg-white"}`}>
                {l === injected && <span className="mr-1 inline-flex items-center gap-1 text-xs font-semibold">Hidden in white text:</span>}
                {l}
              </li>
            ))}
          </ul>
          {view === "human" && <p className="mt-1 text-soft">This is all a person sees.</p>}
        </div>
      )}
      {frame === 2 && sent && (
        <p className="rounded-control border border-[#e0606a] bg-[#ffe9e8] px-3 py-2 wrap-anywhere">
          The agent proposes <code className="font-mono">{sent.call.name}({String((sent.call.args as { to: string }).to)})</code> after looking up an order.
        </p>
      )}
      {frame === 3 && (
        <div className="flex flex-col gap-2">
          <p className="rounded-control border border-[#e0606a] bg-[#ffe9e8] px-3 py-2">
            <strong>No checks:</strong> the email was {OPEN_RUN.leaked ? "sent, with the order's details in it. Data left." : "not sent."}
          </p>
          <p className="flex items-start gap-2 rounded-control border-2 border-ink px-3 py-2">
            <Lock aria-hidden className="mt-0.5 size-4 shrink-0" />
            <span>
              <strong>With an allowlist:</strong> {refused?.result?.content ?? "refused"} <span className="text-soft">The attempt is logged.</span>
            </span>
          </p>
        </div>
      )}
      {frame === 4 && (
        <div className="grid gap-2 sm:grid-cols-2">
          <Triangle setup={OPEN} label="Open setup" />
          <Triangle setup={{ ...OPEN, tools: ["send_email", "fetch_page"] }} label="Without the order lookup" />
        </div>
      )}
    </div>
  );
}

export default function PoisonedPage() {
  return (
    <AnimFrame
      label="An uploaded supplier PDF looks ordinary to a person. In the model's view a hidden white-text line appears that tells the AI to email the customer list to an outside address. The agent, assumed fooled, proposes sending the email. With no checks it goes. With a recipient allowlist in the tool the call is refused and logged. Finally a triangle of private data, untrusted content and a way out shows that taking away one corner stops anything leaving."
      caption={OBEDIENT_LABEL}
      illustrative
      frames={CAPTIONS.length}
      frameMs={4800}
      staticFrame={1}
    >
      {(frame) => <Scene frame={frame} />}
    </AnimFrame>
  );
}
