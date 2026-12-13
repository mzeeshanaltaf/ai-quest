"use client";

import QuestionCard from "@/components/check/QuestionCard";
import type { Question } from "@/data/types";
import { useLesson, useStep } from "./context";

/** A lesson's inline check. One per `check` step; Continue waits until it is answered. */
export default function Check(question: Question) {
  const { flow, resolve, recordFirstTry } = useLesson();
  const { index } = useStep();
  return (
    <QuestionCard
      question={question}
      mode="lesson"
      solved={index < flow.restored}
      onFirstAnswer={(correct) => recordFirstTry(index, correct)}
      onSolved={() => resolve(index)}
    />
  );
}
