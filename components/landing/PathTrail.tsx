import { ArrowRight } from "lucide-react";
import Link from "next/link";
import TopicIconBadge from "@/components/TopicIconBadge";
import Container from "@/components/ui/Container";
import Pill from "@/components/ui/Pill";
import SectionHeading from "@/components/ui/SectionHeading";
import { TOPICS } from "@/data/curriculum";
import type { TopicMeta } from "@/data/types";

const ALL_LIVE = TOPICS.every((t) => t.status === "live");

function Stop({ topic, index }: { topic: TopicMeta; index: number }) {
  const live = topic.status === "live";
  const body = (
    <>
      <TopicIconBadge icon={topic.icon} index={index} />
      <span className="min-w-0 flex-1 text-left">
        <span className="block text-lg leading-snug font-semibold">{topic.title}</span>
        <span className="mt-0.5 block text-sm text-soft">
          {topic.islandName}
          {topic.duration && ` · ${topic.duration}`}
        </span>
        {/* With every topic open, a pill on every stop says nothing. */}
        {!ALL_LIVE && (
          <span className="mt-2 flex items-center gap-2">
            {live ? <Pill tone="brand">Open now</Pill> : <Pill>Coming soon</Pill>}
          </span>
        )}
      </span>
    </>
  );

  const base = "flex items-center gap-4 rounded-card border p-4";
  return live ? (
    <Link
      href={`/learn/${topic.id}`}
      className={`group ${base} border-brand-dark bg-white shadow-lift ${ALL_LIVE ? "" : "ring-4 ring-brand-light"}`}
    >
      {body}
      <ArrowRight aria-hidden className="size-5 shrink-0 transition-transform motion-safe:group-hover:translate-x-1" />
    </Link>
  ) : (
    <div className={`${base} border-line bg-white/70`}>{body}</div>
  );
}

export default function PathTrail() {
  return (
    <section aria-labelledby="path" className="border-t border-line bg-mist py-16 sm:py-24">
      <Container>
        <SectionHeading id="path" eyebrow="AI Developer path" title="Seven stops on the trail">
          The topics come from Pathfinder&apos;s AI Developer roadmap, in order, and all seven are open. Start at the
          first stop, or jump to the one you need.
        </SectionHeading>
        {/* One dashed trail: down the left on phones, down the middle with stops on either side on wide screens. */}
        <ol className="relative mt-12 flex flex-col gap-4 lg:gap-0">
          <span
            aria-hidden
            className="absolute top-4 bottom-4 left-[13px] border-l-[3px] border-dashed border-line-strong lg:left-1/2 lg:-translate-x-1/2"
          />
          {TOPICS.map((topic, i) => {
            const left = i % 2 === 0;
            return (
              <li key={topic.id} className="relative grid grid-cols-[30px_minmax(0,1fr)] items-center gap-3 lg:grid-cols-[minmax(0,1fr)_72px_minmax(0,1fr)] lg:gap-0 lg:py-1.5">
                <span
                  aria-hidden
                  className={`z-10 grid size-[30px] place-items-center rounded-full border-2 font-mono text-xs font-semibold lg:col-start-2 lg:row-start-1 lg:justify-self-center ${
                    topic.status === "live" ? "border-brand-ink bg-brand text-ink" : "border-line-strong bg-white text-soft"
                  }`}
                >
                  {i + 1}
                </span>
                <div className={`lg:row-start-1 ${left ? "lg:col-start-1" : "lg:col-start-3"}`}>
                  <Stop topic={topic} index={i} />
                </div>
              </li>
            );
          })}
        </ol>
      </Container>
    </section>
  );
}
