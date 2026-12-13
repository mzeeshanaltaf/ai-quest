import Container from "@/components/ui/Container";
import { LevelPill } from "@/components/ui/Pill";
import SectionHeading from "@/components/ui/SectionHeading";
import { LEVELS, type LevelId } from "@/data/types";
import { LEVEL_COLORS } from "@/lib/palette";

/** Lesson titles from the curriculum spec. Phase 2 should read them from the topic manifest. */
const LESSONS: Record<LevelId, string[]> = {
  beginner: ["What LLMs are", "Tokens", "Tokenization", "Context window", "Hallucination"],
  intermediate: ["Inference", "Embeddings", "Temperature", "Top-p", "Model limitations", "Talking to LLM APIs"],
  advanced: ["Inside the Transformer", "Open models", "Multimodal models", "Model selection"],
};

export default function Levels() {
  return (
    <section aria-labelledby="levels" className="py-16 sm:py-24">
      <Container>
        <SectionHeading id="levels" eyebrow="Three levels" title="Start where you are">
          Every level is open from the start. Your progress suggests what comes next and never locks anything.
        </SectionHeading>
        <div className="mt-10 grid items-start gap-4 md:grid-cols-3">
          {LEVELS.map((level, i) => {
            const colors = LEVEL_COLORS[level.id];
            return (
              <article
                key={level.id}
                // Stepped down on wide screens: the climb from one level to the next.
                className={`rounded-card border p-5 sm:p-6 ${["md:mt-16", "md:mt-8", ""][i]}`}
                style={{ borderColor: colors.base, background: `color-mix(in srgb, ${colors.light} 38%, white)` }}
              >
                <LevelPill level={level.id} />
                <h3 className="mt-4 text-2xl leading-tight font-semibold tracking-tight">{level.tagline}</h3>
                <p className="mt-2 font-mono text-xs text-soft">
                  LLM Fundamentals · {LESSONS[level.id].length} lessons
                </p>
                <ul className="mt-4 flex flex-col gap-2">
                  {LESSONS[level.id].map((title) => (
                    <li key={title} className="flex items-center gap-2.5 rounded-control bg-white/80 px-3 py-2 text-[15px]">
                      <span aria-hidden className="size-2 shrink-0 rounded-full" style={{ background: colors.dark }} />
                      {title}
                    </li>
                  ))}
                </ul>
              </article>
            );
          })}
        </div>
      </Container>
    </section>
  );
}
