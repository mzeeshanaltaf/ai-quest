import { ArrowRight, ArrowUpRight } from "lucide-react";
import type { Metadata } from "next";
import PathComplete from "@/components/learn/PathComplete";
import SubtopicGroups from "@/components/learn/SubtopicGroups";
import TopicProgress from "@/components/learn/TopicProgress";
import TopicIconBadge from "@/components/TopicIconBadge";
import Button from "@/components/ui/Button";
import Card from "@/components/ui/Card";
import Container from "@/components/ui/Container";
import Pill from "@/components/ui/Pill";
import { TOPICS } from "@/data/curriculum";
import { PATHFINDER_DEVELOPER_URL } from "@/lib/seo";

const ALL_LIVE = TOPICS.every((t) => t.status === "live");

export const metadata: Metadata = {
  title: "AI Developer path",
  description: "Seven topics for building applications powered by LLMs, starting with LLM Fundamentals.",
  alternates: { canonical: "/learn" },
};

export default function LearnPage() {
  return (
    <Container className="py-10 sm:py-16">
      <header>
        <p className="font-mono text-xs font-semibold tracking-[0.14em] text-brand-ink uppercase">Learning path</p>
        <h1 className="mt-3 text-[clamp(34px,5vw,52px)] leading-[1.05] font-semibold tracking-tight">AI Developer</h1>
        <p className="mt-3 text-xl text-soft">Build applications powered by LLMs.</p>
        <a
          href={PATHFINDER_DEVELOPER_URL}
          target="_blank"
          rel="noopener"
          className="mt-2 inline-flex min-h-11 items-center gap-1.5 rounded font-medium underline decoration-brand-dark underline-offset-4 hover:decoration-2"
        >
          See the full AI Developer roadmap on Pathfinder
          <ArrowUpRight aria-hidden className="size-4" />
        </a>
      </header>

      <PathComplete />

      <ol className="mt-8 flex flex-col gap-4">
        {TOPICS.map((topic, i) => {
          const live = topic.status === "live";
          return (
            <li key={topic.id}>
              <Card className={`p-5 sm:p-7 ${live && !ALL_LIVE ? "border-brand-dark ring-4 ring-brand-light" : ""}`}>
                <div className="flex flex-wrap items-start gap-4">
                  <TopicIconBadge icon={topic.icon} index={i} />
                  <div className="min-w-0 flex-1 basis-52">
                    <p className="font-mono text-xs text-soft">
                      Topic {i + 1}
                      {topic.duration && ` · ${topic.duration}`}
                    </p>
                    <h2 className="text-2xl leading-tight font-semibold tracking-tight">{topic.title}</h2>
                  </div>
                  {/* With every topic open, a pill on every card says nothing. */}
                  {!ALL_LIVE && (live ? <Pill tone="brand">Open now</Pill> : <Pill>Coming soon</Pill>)}
                </div>
                <p className="mt-4 mb-5 max-w-[68ch] leading-relaxed">{topic.summary}</p>
                <SubtopicGroups groups={topic.groups} />
                {live && (
                  <div className="mt-6 flex flex-col gap-4 border-t border-line pt-5 sm:flex-row sm:items-center sm:justify-between">
                    <div className="sm:w-80">
                      <TopicProgress topicId={topic.id} title={topic.title} />
                    </div>
                    <Button href={`/learn/${topic.id}`} size="lg">
                      Open {topic.title}
                      <ArrowRight aria-hidden className="size-5" />
                    </Button>
                  </div>
                )}
              </Card>
            </li>
          );
        })}
      </ol>
    </Container>
  );
}
