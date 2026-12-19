import { Plus } from "lucide-react";
import Container from "@/components/ui/Container";
import SectionHeading from "@/components/ui/SectionHeading";

const QUESTIONS = [
  {
    q: "Is it free?",
    a: "Yes. Every lesson, game and review is free.",
  },
  {
    q: "Do I need an account?",
    a: "No. Your progress stays in this browser, so it doesn't follow you to another device, and clearing your site data removes it.",
  },
  {
    q: "What should I know before I start?",
    a: "Basic programming. If you can read a short function, you're ready. You don't need maths or machine-learning experience for LLM Fundamentals. Prompt Engineering builds on it, Retrieval-Augmented Generation builds on both, AI Agents builds on all three, AI Application Engineering turns them into a product (knowing web basics helps there), AI Evaluation & Security tests and defends what you built, and AI Observability watches it in production.",
  },
  {
    q: "Which topics are open?",
    a: "All seven topics of the AI Developer path are open. LLM Fundamentals, Prompt Engineering, Retrieval-Augmented Generation, AI Agents, AI Application Engineering and AI Evaluation & Security are complete. AI Observability, the last topic, has its Beginner and Intermediate levels open, and its Advanced level follows.",
  },
];

export default function Faq() {
  return (
    <section aria-labelledby="faq" className="py-16 sm:py-24">
      <Container className="grid gap-10 lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)] lg:gap-16">
        <SectionHeading id="faq" eyebrow="FAQ" title="Before you set off" />
        <div className="border-t border-line">
          {QUESTIONS.map(({ q, a }) => (
            <details key={q} className="group border-b border-line">
              <summary className="flex min-h-14 list-none items-center justify-between gap-4 py-3 text-lg font-semibold [&::-webkit-details-marker]:hidden">
                {q}
                <Plus aria-hidden className="size-5 shrink-0 transition-transform group-open:rotate-45 motion-reduce:transition-none" />
              </summary>
              <p className="max-w-[62ch] pb-5 leading-relaxed text-soft">{a}</p>
            </details>
          ))}
        </div>
      </Container>
    </section>
  );
}
