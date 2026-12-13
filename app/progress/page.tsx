import type { Metadata } from "next";
import Dashboard from "@/components/progress/Dashboard";
import Container from "@/components/ui/Container";
import { LIVE_TOPICS } from "@/data/curriculum";
import { lessonsFor } from "@/data/topics";
import { loadLesson } from "@/data/topics/loaders";
import type { LessonId } from "@/data/types";

export const metadata: Metadata = {
  title: "Your progress",
  description: "Lessons, reviews and game scores saved in this browser.",
  alternates: { canonical: "/progress" },
  robots: { index: false },
};

/** Step counts come from the lesson files, so they are read here on the server. */
async function stepCounts(): Promise<Record<LessonId, number>> {
  const entries = await Promise.all(
    LIVE_TOPICS.flatMap((topic) =>
      lessonsFor(topic.id)
        .filter((l) => l.available)
        .map(async (l) => [l.id, (await loadLesson(topic.id, l.level, l.slug)).steps.length] as const),
    ),
  );
  return Object.fromEntries(entries);
}

export default async function ProgressPage() {
  return (
    <Container className="py-8 sm:py-12">
      <div className="mx-auto max-w-3xl">
        <h1 className="text-[clamp(34px,5vw,52px)] leading-[1.05] font-semibold tracking-tight">Your progress</h1>
        <Dashboard stepCounts={await stepCounts()} />
      </div>
    </Container>
  );
}
