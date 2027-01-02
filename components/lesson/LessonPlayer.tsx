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

  // Offered until the learner picks an option or scrolls as far as they were. It never holds the
  // steps back: someone who scrolls past it just reads on from the top. Step 2 opens almost at
  // once, so stopping there is not worth an offer.
  const resumeAt = entry?.completedAt ? last : Math.min(last, entry?.stepReached ?? 0);
  const offerResume = hydrated && !bannerClosed && resumeAt > 1 && flow.revealed < resumeAt;

  /** Saves how far the learner got. `scroll` also brings the step into view (used when resuming). */
  const reach = useCallback(
    (index: number, scroll = false) => {
      if (scroll) scrollTo.current = index;
      const { markStep, completeLesson } = useProgress.getState();
      markStep(lessonId, index);
      if (index === last) completeLesson(lessonId);
    },
    [lessonId, last],
  );

  /** Shows the next step in place, below the one just read. No scrolling: the page simply grows. */
  const continueLesson = useCallback(() => {
    if (!canContinue(flow, steps)) return;
    if (!offerResume) setBannerClosed(true);
    dispatch({ type: "continue" });
    reach(flow.revealed + 1);
  }, [flow, steps, reach, offerResume]);

  const skipGame = () => {
    dispatch({ type: "resolve", index: flow.revealed });
  };

  const resolve = useCallback((index: number) => dispatch({ type: "resolve", index }), []);

  const recordFirstTry = useCallback(
    (index: number, correct: boolean, within = 0) => {
      const { lessons, recordCheck } = useProgress.getState();
      // Checks are answered in order, so the saved total says which ones already counted.
      if (checkOrdinal(steps, index) + within >= (lessons[lessonId]?.checksTotal ?? 0)) recordCheck(lessonId, correct);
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

  const finished = isLastStep(flow, steps);

  // The next step appears by itself once the end of the current one is on screen, so reading is
  // just scrolling. A check or a game holds it back until it is answered or finished, then it waits
  // a moment so the answer's explanation can be read.
  const sentinel = useRef<HTMLDivElement>(null);
  const afterGate = steps[flow.revealed]?.kind === "check" || steps[flow.revealed]?.kind === "game";
  useEffect(() => {
    if (!hydrated || !canContinue(flow, steps)) return;
    const el = sentinel.current;
    if (!el) return;
    const delay = afterGate ? 1100 : 300;
    let timer: ReturnType<typeof setTimeout> | undefined;
    const arm = () => {
      timer ??= setTimeout(continueLesson, delay);
    };
    const disarm = () => {
      clearTimeout(timer);
      timer = undefined;
    };
    if (typeof IntersectionObserver === "undefined") {
      arm();
      return disarm;
    }
    // Fires once when observing starts, so a step that ends above the fold continues at once.
    // Several changes can arrive together: only the latest one is true now.
    const observer = new IntersectionObserver((hits) => (hits.at(-1)?.isIntersecting ? arm() : disarm()), {
      rootMargin: "0px 0px 80px 0px",
    });
    observer.observe(el);
    return () => {
      observer.disconnect();
      disarm();
    };
  }, [hydrated, flow, steps, afterGate, continueLesson]);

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

      {offerResume && entry && (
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
                  reach(resumeAt, true);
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
        <div className="border-t border-line py-6">
          {/* The next step opens by itself when this marker scrolls into view. */}
          <div ref={sentinel} aria-hidden className="h-px" />
          {blocked ? (
            <div className="flex flex-col items-start gap-3">
              <p className="text-sm text-soft" aria-live="polite">
                {blocked === "check"
                  ? "Answer the question to go on."
                  : "Finish the game to go on, or skip it for now."}
              </p>
              {blocked === "game" && (
                <Button size="lg" variant="secondary" onClick={skipGame}>
                  Skip for now
                </Button>
              )}
            </div>
          ) : (
            <p aria-hidden className="flex items-center gap-1.5 text-sm text-soft">
              <ChevronDown className="size-4 motion-safe:animate-bounce" />
              Keep scrolling: the next step opens by itself.
            </p>
          )}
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
