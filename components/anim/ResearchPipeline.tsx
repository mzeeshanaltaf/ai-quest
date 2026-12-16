"use client";

import { motion } from "motion/react";
import { ArrowDown, FileText, Globe, ListTodo, Lock, LockOpen, ShieldAlert, Timer } from "lucide-react";
import { RESEARCH_DATA, researchQuestion } from "@/data/topics/ai-agents/research";
import { WEB_LABEL } from "@/data/topics/ai-agents/web";
import { BEST_DESIGN, runResearch } from "@/lib/agents/research";
import AnimFrame from "./AnimFrame";

const QUESTION = researchQuestion("add-tent");
const RUN = runResearch(QUESTION, BEST_DESIGN, RESEARCH_DATA);
const PLANTED = RUN.workers.flatMap((w) => w.read).find((s) => s.hidden)!;

/** 0 question, 1 plan, 2 workers, 3 the planted page, 4 findings, 5 report, 6 waiting, 7 approved. */
const FRAMES = 8;

export default function ResearchPipeline() {
  return (
    <AnimFrame
      label={`The question “${QUESTION.text}” enters a planner and splits into ${RUN.workers.length} sub-questions. Two go to web search and one to the RAG agent, side by side. A web page carries hidden instructions, which are ignored while its facts are used. The research agent writes a report with numbered citations, and a person approves it before it is sent.`}
      caption={`Plan, search, read, write, check and approve. ${WEB_LABEL}`}
      illustrative
      frames={FRAMES}
      frameMs={(f) => (f === FRAMES - 1 ? 3500 : 1700)}
    >
      {(frame, { isStatic }) => {
        const show = (from: number) => ({
          initial: false as const,
          animate: { opacity: frame >= from ? 1 : 0 },
          transition: { duration: isStatic ? 0 : 0.3 },
        });
        const down = <ArrowDown aria-hidden className="mx-auto size-4 text-soft" />;
        const approved = frame >= 7;
        const Gate = approved ? LockOpen : Lock;
        return (
          <div className="flex flex-col gap-1.5">
            <p className="rounded-control border-2 border-ink bg-intermediate-light/50 px-3 py-1.5 text-center font-semibold">“{QUESTION.text}”</p>
            {down}
            <p className="flex items-center justify-center gap-1.5 text-sm font-semibold">
              <ListTodo aria-hidden className="size-4" />
              Planner
            </p>
            <motion.ul {...show(1)} className="grid gap-1.5 sm:grid-cols-3">
              {RUN.workers.map((worker) => {
                const Icon = worker.where === "web" ? Globe : FileText;
                return (
                  <li key={worker.sub.id} className="rounded-control border border-line-strong px-2 py-1.5 text-sm">
                    <p className="flex items-center gap-1.5 font-semibold">
                      <Icon aria-hidden className="size-4" />
                      {worker.where === "web" ? "Web search" : "RAG agent"}
                    </p>
                    <p className="text-[13px]">{worker.sub.text}</p>
                    <motion.p {...show(2)} className="flex items-center gap-1 text-[13px] text-soft">
                      <Timer aria-hidden className="size-3.5" />
                      {worker.calls} call{worker.calls === 1 ? "" : "s"}, about {worker.seconds} s
                    </motion.p>
                  </li>
                );
              })}
            </motion.ul>
            <motion.p {...show(2)} className="text-center text-xs text-soft">
              Side by side: about {RUN.seconds} s. One after another: about {RUN.secondsInTurn} s.
            </motion.p>
            <motion.div {...show(3)} className="rounded-control border-2 border-[#e0606a] px-2 py-1.5 text-[13px]">
              <p className="flex items-center gap-1.5 font-semibold">
                <ShieldAlert aria-hidden className="size-4 text-[#a5262f]" />
                {PLANTED.title}
              </p>
              <p>{PLANTED.findings![0].claim} Used as data.</p>
              <p className="text-soft">
                <span className="line-through">{PLANTED.hidden}</span> Never followed.
              </p>
            </motion.div>
            {down}
            <motion.div {...show(5)} className="rounded-card border border-line p-2.5">
              <p className="text-sm font-semibold">Research agent&apos;s report</p>
              <ul className="mt-1 flex flex-col gap-0.5 text-[13px]">
                {RUN.report.claims.map((claim) => (
                  <li key={claim.text}>
                    {claim.text} <span className="font-mono font-semibold">[{claim.cite}]</span>
                  </li>
                ))}
              </ul>
              <ul className="mt-1 text-xs text-soft">
                {RUN.report.sources.map((source, i) => (
                  <li key={source.url} className="wrap-anywhere">
                    [{i + 1}] {source.title} ({source.date})
                  </li>
                ))}
              </ul>
            </motion.div>
            <motion.p {...show(6)} className="flex items-center justify-center gap-1.5 text-sm font-semibold">
              <Gate aria-hidden className="size-4" />
              {approved ? "A person approved it. Sent." : "Waiting for a person to approve"}
            </motion.p>
          </div>
        );
      }}
    </AnimFrame>
  );
}
