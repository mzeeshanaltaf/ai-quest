import { ArrowRight, Map, Swords } from "lucide-react";
import Button from "@/components/ui/Button";
import Container from "@/components/ui/Container";
import { PATHFINDER_URL } from "@/lib/seo";

export default function PathfinderBand() {
  return (
    <section aria-labelledby="pathfinder">
      <Container>
        <div className="flex flex-col gap-8 rounded-3xl bg-ink px-6 py-9 text-white sm:px-12 sm:py-12 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <h2 id="pathfinder" className="text-[clamp(26px,3.2vw,38px)] leading-tight font-semibold tracking-tight text-balance">
              Plan your route on Pathfinder. Master it on AI Quest.
            </h2>
            <ul className="mt-5 flex flex-col gap-3 text-[#cfc9e6] sm:flex-row sm:gap-8">
              <li className="flex items-center gap-2.5">
                <Map aria-hidden className="size-5 shrink-0 text-advanced" />
                Pathfinder shows what to learn
              </li>
              <li className="flex items-center gap-2.5">
                <Swords aria-hidden className="size-5 shrink-0 text-brand" />
                AI Quest teaches it in depth
              </li>
            </ul>
          </div>
          <Button href={PATHFINDER_URL} variant="inverse" size="lg" className="shrink-0 self-start lg:self-auto">
            Open Pathfinder
            <ArrowRight aria-hidden className="size-5 -rotate-45" />
          </Button>
        </div>
      </Container>
    </section>
  );
}
