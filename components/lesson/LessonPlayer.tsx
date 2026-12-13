"use client";

import { ArrowRight, ChevronDown, PartyPopper, RotateCcw } from "lucide-react";
import { useCallback, useEffect, useReducer, useRef, useState, type ReactNode } from "react";
import Button from "@/components/ui/Button";
import Card from "@/components/ui/Card";
import ProgressBar from "@/components/ui/ProgressBar";
import type { LessonId } from "@/data/types";
import { useHydrated } from "@/hooks/useHydrated";
import { useReducedMotionPref } from "@/hooks/useReducedMotionPref";
import {
  blockedBy,
  canContinue,
  checkOrdinal,
  flowReducer,
  initialFlow,
  isLastStep,
  type FlowAction,
  type FlowState,
  type StepInfo,
} from "@/lib/lessonFlow";
import { useProgress } from "@/store/progress";
import { LessonContext } from "./context";
import LessonFeedback from "./LessonFeedback";
import { stepId } from "./Step";

export interface NextUp {
  href: string;
  label: string;
}

/** Reveals a lesson's steps one after another and saves how far the learner got. */
export default function LessonPlayer({
  lessonId,
  steps,
  next,
  children,
}: {
  lessonId: LessonId;
  steps: StepInfo[];
  next: NextUp;
  children: ReactNode;
}) {
  const [flow, dispatch] = useReducer(
    (state: FlowState, action: FlowAction) => flowReducer(state, action, steps),
    initialFlow,
  );
  const hydrated = useHydrated();
  const reducedMotion = useReducedMotionPref();
  const entry = useProgress((s) => s.lessons[lessonId]);
  const [bannerClosed, setBannerClosed] = useState(false);
  /** The step to scroll to once it is on screen. Only set by the learner's own actions. */
  const scrollTo = useRef<number | null>(null);

  const last = steps.length - 1;
  const blocked = blockedBy(flow, steps);

  const reach = useCallback(
    (index: number) => {
      scrollTo.current = index;
      const { markStep, completeLesson } = useProgress.getState();
      markStep(lessonId, index);
      if (index === last) completeLesson(lessonId);
    },
    [lessonId, last],
  );

  const continueLesson = useCallback(() => {
    if (!canContinue(flow, steps)) return;
    setBannerClosed(true);
    dispatch({ type: "continue" });
    reach(flow.revealed + 1);
  }, [flow, steps, reach]);

  const skipGame = () => {
    setBannerClosed(true);
    dispatch({ type: "resolve", index: flow.revealed });
    if (!isLastStep(flow, steps)) {
      dispatch({ type: "continue" });
      reach(flow.revealed + 1);
    }
  };

  const resolve = useCallback((index: number) => dispatch({ type: "resolve", index }), []);

  const recordFirstTry = useCallback(
    (index: number, correct: boolean) => {
      const { lessons, recordCheck } = useProgress.getState();
      // Checks are answered in order, so the saved total says which ones already counted.
      if (checkOrdinal(steps, index) >= (lessons[lessonId]?.checksTotal ?? 0)) recordCheck(lessonId, correct);
    },
    [lessonId, steps],
  );

  useEffect(() => {
    if (scrollTo.current !== flow.revealed) return;
    scrollTo.current = null;
    const section = document.getElementById(stepId(flow.revealed));
    section?.focus({ preventScroll: true });
    section?.scrollIntoView({ behavior: reducedMotion ? "auto" : "smooth", block: "start" });
  }, [flow.revealed, reducedMotion]);

  // Enter or Space continues when focus is on the page or a step, never on a control.
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key !== "Enter" && e.key !== " ") return;
      if (e.defaultPrevented || e.repeat || e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return;
      const target = e.target as HTMLElement;
      if (target !== document.body && !target.hasAttribute("data-lesson-step")) return;
      if (!canContinue(flow, steps)) return;
      e.preventDefault();
      continueLesson();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [flow, steps, continueLesson]);

  const offerResume =
    hydrated && !bannerClosed && flow.revealed === 0 && entry && (entry.completedAt || entry.stepReached > 0);
  const resumeAt = Math.min(last, entry?.stepReached ?? 0);
  const finished = isLastStep(flow, steps);

  return (
    <LessonContext value={{ lessonId, steps, flow, resolve, recordFirstTry, continueLesson }}>
      <div className="sticky top-0 z-30 -mx-4 bg-white/95 px-4 py-2.5 backdrop-blur sm:mx-0 sm:px-0">
        <div className="flex items-center gap-3">
          <ProgressBar value={((flow.revealed + 1) / steps.length) * 100} label="Lesson steps" className="flex-1" />
          <p className="shrink-0 text-sm text-soft tabular-nums">
            Step {flow.revealed + 1} of {steps.length}
          </p>
        </div>
      </div>

      {offerResume && (
        <Card className="mt-3 flex flex-col gap-3 border-brand-dark/50 bg-brand-light/30 p-4 sm:flex-row sm:items-center sm:justify-between">
          <p className="font-semibold">
            {entry.completedAt ? "You've finished this lesson." : `You stopped at step ${resumeAt + 1} of ${steps.length}.`}
          </p>
          <div className="flex flex-wrap gap-2">
            <Button
              onClick={() => {
                setBannerClosed(true);
                if (entry.completedAt) {
                  dispatch({ type: "showAll" });
                } else {
                  dispatch({ type: "restore", to: resumeAt });
                  reach(resumeAt);
                }
              }}
            >
              {entry.completedAt ? "Show all steps" : `Resume at step ${resumeAt + 1}`}
            </Button>
            <Button variant="secondary" onClick={() => setBannerClosed(true)}>
              <RotateCcw aria-hidden className="size-4" />
              {entry.completedAt ? "Go through it again" : "Start from the top"}
            </Button>
          </div>
        </Card>
      )}

      <div className="mt-2">{children}</div>

      {!finished ? (
        <div className="flex flex-col items-start gap-2 border-t border-line py-6">
          <div className="flex flex-wrap gap-3">
            <Button size="lg" onClick={continueLesson} disabled={blocked !== null}>
              Continue
              <ChevronDown aria-hidden className="size-5" />
            </Button>
            {blocked === "game" && (
              <Button size="lg" variant="secondary" onClick={skipGame}>
                Skip for now
              </Button>
            )}
          </div>
          <p className="text-sm text-soft" aria-live="polite">
            {blocked === "check"
              ? "Answer the question to continue."
              : blocked === "game"
                ? "Finish the game to continue, or skip it for now."
                : "Press Enter to continue."}
          </p>
        </div>
      ) : (
        <Card className="mt-2 border-brand-dark bg-brand-light/30 p-5 sm:p-7 motion-safe:animate-rise">
          <h2 className="flex items-center gap-2.5 text-2xl font-semibold tracking-tight">
            <PartyPopper aria-hidden className="size-6 text-brand-ink" />
            Lesson complete
          </h2>
          {hydrated && entry && entry.checksTotal > 0 && (
            <p className="mt-2 text-lg">
              Right on the first try:{" "}
              <strong className="tabular-nums">
                {entry.firstTryCorrect} of {entry.checksTotal}
              </strong>{" "}
              {entry.checksTotal === 1 ? "check" : "checks"}.
            </p>
          )}
          <Button href={next.href} size="lg" className="mt-4">
            {next.label}
            <ArrowRight aria-hidden className="size-5" />
          </Button>
          <LessonFeedback lessonId={lessonId} />
        </Card>
      )}
    </LessonContext>
  );
}
