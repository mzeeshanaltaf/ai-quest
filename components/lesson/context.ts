"use client";

import { createContext, useContext } from "react";
import type { LessonId } from "@/data/types";
import type { FlowState, StepInfo } from "@/lib/lessonFlow";

export interface LessonContextValue {
  lessonId: LessonId;
  steps: readonly StepInfo[];
  flow: FlowState;
  /** A check was answered, or a game finished: Continue can unlock. */
  resolve: (index: number) => void;
  /** Report a check's first try. Saved once per check, even across reloads. */
  recordFirstTry: (index: number, correct: boolean, within?: number) => void;
  continueLesson: () => void;
}

export const LessonContext = createContext<LessonContextValue | null>(null);

export function useLesson(): LessonContextValue {
  const value = useContext(LessonContext);
  if (!value) throw new Error("This component must be used inside <LessonPlayer>.");
  return value;
}

export interface StepContextValue {
  index: number;
  /** False while the step is still hidden: don't load animations or games yet. */
  revealed: boolean;
}

export const StepContext = createContext<StepContextValue | null>(null);

export function useStep(): StepContextValue {
  const value = useContext(StepContext);
  if (!value) throw new Error("This component must be used inside <Step>.");
  return value;
}
