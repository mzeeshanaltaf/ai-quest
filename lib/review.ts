/** Level review scoring: one point per question, broken down by the lesson that teaches it. */

export interface LessonScore {
  lesson: string;
  correct: number;
  total: number;
}

export function reviewBreakdown(questions: readonly { id: string; lesson: string }[], correct: ReadonlySet<string>) {
  const byLesson = new Map<string, LessonScore>();
  for (const { id, lesson } of questions) {
    const entry = byLesson.get(lesson) ?? { lesson, correct: 0, total: 0 };
    entry.total += 1;
    if (correct.has(id)) entry.correct += 1;
    byLesson.set(lesson, entry);
  }
  const lessons = [...byLesson.values()];
  return { score: lessons.reduce((sum, l) => sum + l.correct, 0), total: questions.length, lessons };
}
