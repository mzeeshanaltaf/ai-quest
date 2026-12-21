"use client";

import { createContext, useContext } from "react";
import QuestionCard from "@/components/check/QuestionCard";
import type { Question } from "@/data/types";
import { useLesson, useStep } from "./context";

/** Set by `CheckSet` around each of its questions. */
export interface CheckSlot {
  /** Position in the set, from 0. */
  position: number;
  onSolved: () => void;
}

export const CheckSlotContext = createContext<CheckSlot | null>(null);

/** A lesson's inline check. Alone in its step, or one of a `CheckSet`; the next step waits until it is answered. */
export default function Check(question: Question) {
  const { flow, resolve, recordFirstTry } = useLesson();
  const { index } = useStep();
  const slot = useContext(CheckSlotContext);
  return (
    <QuestionCard
      question={question}
      mode="lesson"
      solved={index < flow.restored}
      onFirstAnswer={(correct) => recordFirstTry(index, correct, slot?.position ?? 0)}
      onSolved={() => (slot ? slot.onSolved() : resolve(index))}
    />
  );
}
