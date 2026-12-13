"use client";

import { BookOpen, CircleHelp, Gamepad2, ListChecks, Play, type LucideIcon } from "lucide-react";
import type { ReactNode } from "react";
import type { StepKind } from "@/lib/lessonFlow";
import { StepContext, useLesson } from "./context";

const KINDS: Record<StepKind, { label: string; icon: LucideIcon; color: string }> = {
  explain: { label: "Explain", icon: BookOpen, color: "text-brand-ink" },
  animation: { label: "See it", icon: Play, color: "text-advanced-ink" },
  game: { label: "Play it", icon: Gamepad2, color: "text-intermediate-ink" },
  check: { label: "Check", icon: CircleHelp, color: "text-ink" },
  recap: { label: "Key terms", icon: ListChecks, color: "text-brand-ink" },
};

export const stepId = (index: number) => `step-${index}`;

/**
 * One block of a lesson. All steps are in the server HTML; the ones not reached yet are hidden.
 * `index` is added at build time (lib/mdx/remark-step-index.mjs).
 */
export default function Step({
  kind,
  title,
  index = 0,
  children,
}: {
  kind: StepKind;
  title: string;
  index?: number;
  /** Also added at build time; the player reads the count from the module's `steps`. */
  count?: number;
  children: ReactNode;
}) {
  const { flow } = useLesson();
  const revealed = index <= flow.revealed;
  const { label, icon: Icon, color } = KINDS[kind];
  const headingId = `${stepId(index)}-title`;

  return (
    <StepContext value={{ index, revealed }}>
      <section
        id={stepId(index)}
        data-lesson-step
        tabIndex={-1}
        hidden={!revealed}
        aria-labelledby={headingId}
        className="scroll-mt-20 border-t border-line pt-8 pb-10 first:border-t-0 first:pt-4 focus-visible:outline-none motion-safe:animate-rise"
      >
        <p className={`flex items-center gap-2 font-mono text-xs font-semibold tracking-[0.14em] uppercase ${color}`}>
          <Icon aria-hidden className="size-4" />
          {label}
        </p>
        <h2 id={headingId} className="mt-2 text-[clamp(22px,3vw,28px)] leading-tight font-semibold tracking-tight text-balance">
          {title}
        </h2>
        <div className="mt-4 flex flex-col gap-4 text-[17px] leading-[1.7]">{children}</div>
      </section>
    </StepContext>
  );
}
