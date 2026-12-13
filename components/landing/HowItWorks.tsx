import Card from "@/components/ui/Card";
import Container from "@/components/ui/Container";
import SectionHeading from "@/components/ui/SectionHeading";
import StepArt, { type StepArtKind } from "./StepArt";

const STEPS: { kind: StepArtKind; title: string; text: string }[] = [
  { kind: "explain", title: "Explain", text: "A few plain sentences. One idea at a time, with concrete examples." },
  { kind: "see", title: "See it", text: "An animation shows the idea moving, so you can picture what happens inside." },
  { kind: "play", title: "Play it", text: "A short mini-game where you guess, try and find out. Skip it any time." },
  { kind: "check", title: "Check", text: "Quick questions in line. A wrong answer explains itself, then you retry." },
];

export default function HowItWorks() {
  return (
    <section aria-labelledby="how" className="border-y border-line bg-white py-16 sm:py-24">
      <Container>
        <SectionHeading id="how" eyebrow="How it works" title="Every lesson is four moves">
          Each one takes about 6–10 minutes and ends with a recap of the key terms.
        </SectionHeading>
        <ol className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {STEPS.map((step, i) => (
            <li key={step.kind}>
              <Card className="flex h-full flex-col p-3">
                <StepArt kind={step.kind} />
                <div className="px-2 pt-4 pb-2">
                  <h3 className="flex items-baseline gap-2 text-xl font-semibold">
                    <span className="font-mono text-sm text-soft">{i + 1}</span>
                    {step.title}
                  </h3>
                  <p className="mt-1.5 leading-relaxed text-soft">{step.text}</p>
                </div>
              </Card>
            </li>
          ))}
        </ol>
      </Container>
    </section>
  );
}
