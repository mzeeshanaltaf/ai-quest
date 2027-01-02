import { ArrowRight, ArrowUpRight } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import Button from "@/components/ui/Button";
import Card from "@/components/ui/Card";
import Container from "@/components/ui/Container";
import { LevelPill } from "@/components/ui/Pill";
import SectionHeading from "@/components/ui/SectionHeading";
import { LIVE_TOPICS } from "@/data/curriculum";
import { LEVELS } from "@/data/types";
import { PATHFINDER_URL, SITE_NAME, TAGLINE } from "@/lib/seo";

const REPO_URL = "https://github.com/mzeeshanaltaf/ai-quest";
const AUTHOR_URL = "https://zeeshanai.cloud";

export const metadata: Metadata = {
  title: "About",
  description:
    "What AI Quest is, how a lesson works, what it saves in your browser and what it measures. Free, no account, no AI model calls.",
  alternates: { canonical: "/about" },
};

const PARTS = [
  { name: "Explain", text: "A few sentences in plain words, with one idea at a time." },
  { name: "See it", text: "An animation of the idea that loops, pauses and holds still if you prefer less motion." },
  { name: "Play it", text: "A short mini-game where you try the idea yourself. You can skip it and come back." },
  { name: "Checks", text: "Quick questions along the way. A wrong answer shows why and lets you try again." },
  { name: "Key terms", text: "A recap of the words you just met." },
] as const;

const lessonTotal = LIVE_TOPICS.reduce((sum, t) => sum + (t.lessonCount ?? 0), 0);

export default function AboutPage() {
  return (
    <Container className="py-10 sm:py-16">
      <header className="max-w-[68ch]">
        <p className="font-mono text-xs font-semibold tracking-[0.14em] text-brand-ink uppercase">About</p>
        <h1 className="mt-3 text-[clamp(34px,5vw,52px)] leading-[1.05] font-semibold tracking-tight text-balance">
          About {SITE_NAME}
        </h1>
        <p className="mt-3 text-xl font-medium">{TAGLINE}</p>
        <p className="mt-4 text-xl leading-relaxed text-soft">
          {SITE_NAME} teaches how to build applications powered by large language models. It is for developers who are new to AI and
          want to understand each idea, not only copy a snippet.
        </p>
        <div className="mt-6 flex flex-wrap gap-3">
          <Button href="/learn" size="lg">
            Start learning
            <ArrowRight aria-hidden className="size-5" />
          </Button>
          <Button href="/progress" size="lg" variant="secondary">
            Your progress
          </Button>
        </div>
      </header>

      <section aria-labelledby="how" className="mt-14 sm:mt-20">
        <SectionHeading id="how" eyebrow="How it works" title="One idea per lesson">
          Every lesson has the same five parts, so you always know what comes next.
        </SectionHeading>
        <ol className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {PARTS.map((part, i) => (
            <li key={part.name}>
              <Card className="h-full p-5">
                <p className="font-mono text-xs text-soft">Part {i + 1}</p>
                <h3 className="mt-1 text-xl font-semibold tracking-tight">{part.name}</h3>
                <p className="mt-2 leading-relaxed">{part.text}</p>
              </Card>
            </li>
          ))}
        </ol>
        <p className="mt-6 max-w-[68ch] leading-relaxed">
          The next lesson opens as you scroll. Nothing is locked: every level and lesson is open from the start, and your progress only
          suggests what to read next.
        </p>
      </section>

      <section aria-labelledby="inside" className="mt-14 sm:mt-20">
        <SectionHeading id="inside" eyebrow="What's inside" title="The AI Developer path">
          {LIVE_TOPICS.length} topics and {lessonTotal} lessons, each topic in three levels. The topics follow the AI Developer roadmap on{" "}
          <a href={PATHFINDER_URL} target="_blank" rel="noopener" className="font-medium text-ink underline underline-offset-4">
            Pathfinder AI
          </a>
          .
        </SectionHeading>
        <ul className="mt-8 grid gap-3 sm:grid-cols-2">
          {LIVE_TOPICS.map((topic) => (
            <li key={topic.id}>
              <Link
                href={`/learn/${topic.id}`}
                className="flex min-h-14 items-center justify-between gap-3 rounded-card border border-line bg-white px-4 py-3 shadow-soft hover:border-line-strong"
              >
                <span className="font-semibold">{topic.title}</span>
                <span className="shrink-0 text-sm text-soft tabular-nums">{topic.lessonCount} lessons</span>
              </Link>
            </li>
          ))}
        </ul>
        <ul className="mt-8 grid gap-4 sm:grid-cols-3">
          {LEVELS.map((level) => (
            <li key={level.id}>
              <Card className="h-full p-5">
                <LevelPill level={level.id} />
                <p className="mt-3 text-lg font-semibold tracking-tight">{level.tagline}</p>
              </Card>
            </li>
          ))}
        </ul>
        <p className="mt-6 max-w-[68ch] leading-relaxed">
          The levels split a topic&apos;s subtopics between them, so each lesson is new material and not a repeat. Each level ends with a
          10-question review.
        </p>
      </section>

      <section aria-labelledby="data" className="mt-14 sm:mt-20">
        <SectionHeading id="data" eyebrow="Your data" title="What is saved, and where" />
        <ul className="mt-6 flex max-w-[68ch] flex-col gap-4 leading-relaxed">
          <li>
            <strong>Progress stays in your browser.</strong> There are no accounts and no server-side copy. Lessons you finished, review
            scores and game best scores are kept in this browser&apos;s local storage. Clearing site data erases them, so use{" "}
            <Link href="/progress" className="font-medium underline underline-offset-4">
              export on the progress page
            </Link>{" "}
            to keep a backup or move to another device.
          </li>
          <li>
            <strong>No AI model is called.</strong> Every animation and game runs in your browser. Where a number is simulated, it is
            labelled &ldquo;Illustrative&rdquo;. The one real piece of machinery is the GPT-4o tokenizer, which the token demos use and
            name.
          </li>
          <li>
            <strong>Analytics are simple and anonymous.</strong> The site uses a self-hosted Umami instance, which sets no cookies. It
            counts page views, and when you rate a lesson it records the lesson, thumbs up or down and the reason you picked. When you
            play a lesson video, it records which lesson. It records nothing about who you are.
          </li>
          <li>
            <strong>Lesson videos are hosted by YouTube.</strong> Nothing loads from YouTube until you press play. After that,
            YouTube&apos;s own privacy policy applies to the player.
          </li>
        </ul>
      </section>

      <section aria-labelledby="accuracy" className="mt-14 sm:mt-20">
        <SectionHeading id="accuracy" eyebrow="Accuracy" title="How much to trust it" />
        <div className="mt-6 flex max-w-[68ch] flex-col gap-4 leading-relaxed">
          <p>
            The lessons, games and questions were written with Claude, an AI assistant from Anthropic, and checked against the
            providers&apos; documentation. An AI specialist has then reviewed them line by line. Even so, treat this as a study aid and
            check anything you are about to ship against the official docs.
          </p>
          <p>
            Facts that change quickly, such as model names, context sizes and prices, are kept in one place and dated, and lessons
            avoid quoting them where a link to the source will do. If something is wrong or out of date, please say so.
          </p>
        </div>
      </section>

      <section aria-labelledby="contact" className="mt-14 sm:mt-20">
        <Card className="border-brand-dark bg-brand-light/30 p-6 sm:p-8">
          <h2 id="contact" className="text-2xl font-semibold tracking-tight">
            Feedback and source
          </h2>
          <p className="mt-3 max-w-[68ch] leading-relaxed">
            Built by{" "}
            <a href={AUTHOR_URL} target="_blank" rel="noopener" className="font-medium underline underline-offset-4">
              Zeeshan Altaf
            </a>
            . The code is open on GitHub. Each lesson ends with a thumbs-up or thumbs-down, which is the quickest way to tell us what
            to improve.
          </p>
          <div className="mt-5 flex flex-wrap gap-3">
            <Button href="/contact">Send feedback</Button>
            <Button href={REPO_URL} variant="secondary">
              View the code
              <ArrowUpRight aria-hidden className="size-4" />
              <span className="sr-only">on GitHub, opens in a new tab</span>
            </Button>
          </div>
        </Card>
      </section>
    </Container>
  );
}
