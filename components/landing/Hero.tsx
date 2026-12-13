import { ArrowRight } from "lucide-react";
import Button from "@/components/ui/Button";
import Container from "@/components/ui/Container";
import ContinueCard from "./ContinueCard";
import TokenChipperLazy from "./TokenChipperLazy";

export default function Hero() {
  return (
    <section className="relative isolate overflow-hidden">
      <div aria-hidden className="bg-trail-dots absolute inset-0 -z-10" />
      <div aria-hidden className="absolute -top-40 right-[-10%] -z-10 size-144 rounded-full bg-brand-light/50 blur-3xl" />
      <Container className="grid items-center gap-10 pt-10 pb-16 sm:pt-16 lg:grid-cols-[minmax(0,1fr)_minmax(0,0.92fr)] lg:gap-14 lg:pb-24">
        <div className="motion-safe:animate-rise">
          <h1 className="text-[clamp(40px,6.4vw,68px)] leading-[1.02] font-semibold tracking-tight text-balance">
            Master AI,{" "}
            <span className="relative inline-block">
              one quest
              <svg aria-hidden viewBox="0 0 200 16" preserveAspectRatio="none" className="absolute -bottom-1 left-0 h-3 w-full">
                <path d="M3 11c40-7 86-9 126-6s52 5 68 1" fill="none" stroke="#38c86b" strokeWidth="6" strokeLinecap="round" />
              </svg>
            </span>{" "}
            at a time.
          </h1>
          <p className="mt-6 max-w-[46ch] text-lg leading-relaxed text-soft sm:text-xl">
            Learn how AI development really works: a short explanation, an animation that shows it, a mini-game you play,
            then a quick check.
          </p>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <Button href="/learn/llm-fundamentals" size="lg">
              Start LLM Fundamentals
              <ArrowRight aria-hidden className="size-5" />
            </Button>
            <Button href="/learn" variant="secondary" size="lg">
              See the path
            </Button>
          </div>
          <p className="mt-4 text-sm text-soft">Free · No account · Progress stays in your browser</p>
          <ContinueCard />
        </div>
        {/* A fixed floor height, so the page doesn't jump when the demo arrives. */}
        <div className="grid min-h-104 min-w-0 grid-cols-1">
          <TokenChipperLazy />
        </div>
      </Container>
    </section>
  );
}
