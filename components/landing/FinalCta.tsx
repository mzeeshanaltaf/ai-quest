import { ArrowRight } from "lucide-react";
import Button from "@/components/ui/Button";
import Container from "@/components/ui/Container";
import { LogoMark } from "@/components/ui/Logo";

export default function FinalCta() {
  return (
    <section aria-labelledby="start" className="relative isolate overflow-hidden border-t border-line py-20 text-center sm:py-28">
      <div aria-hidden className="bg-trail-dots absolute inset-0 -z-10" />
      <Container className="flex flex-col items-center">
        <LogoMark size={56} />
        <h2 id="start" className="mt-6 text-[clamp(30px,4vw,48px)] leading-[1.08] font-semibold tracking-tight text-balance">
          Your first quest: what is an LLM?
        </h2>
        <p className="mt-3 max-w-[44ch] text-lg leading-relaxed text-soft">
          Start at the beginning, or jump to any level. Nothing is locked.
        </p>
        <Button href="/learn/llm-fundamentals" size="lg" className="mt-8">
          Start LLM Fundamentals
          <ArrowRight aria-hidden className="size-5" />
        </Button>
      </Container>
    </section>
  );
}
