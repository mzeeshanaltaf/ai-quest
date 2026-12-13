import { Gamepad2 } from "lucide-react";
import Card from "@/components/ui/Card";
import Container from "@/components/ui/Container";
import SectionHeading from "@/components/ui/SectionHeading";
import { TOKENIZER_LABEL } from "@/lib/tokenizer";
import TokenChip from "./TokenChip";
import { TEASER_GUESS, TEASER_PHRASE, TEASER_PIECES } from "./teaserPhrase";

/** A still picture of a Token Ninja round after the reveal. Not playable. */
export default function GameTeaser() {
  return (
    <section aria-labelledby="games" className="py-16 sm:py-24">
      <Container className="grid items-center gap-10 lg:grid-cols-2 lg:gap-16">
        <div>
          <SectionHeading id="games" eyebrow="Mini-games" title="Guess first. Then find out.">
            Every lesson has a game, and the learning happens in the feedback. How many tokens is that sentence? Which word
            comes next? Which model would you pick?
          </SectionHeading>
          <p className="mt-4 max-w-[52ch] leading-relaxed text-soft">
            Games keep your best score. There are no points to grind and no streaks to lose.
          </p>
        </div>

        <Card className="relative p-5 shadow-lift sm:p-6 lg:rotate-1">
          <div className="flex items-center justify-between gap-3">
            <p className="flex items-center gap-2 font-semibold">
              <Gamepad2 aria-hidden className="size-5 text-intermediate-ink" />
              Token Ninja
            </p>
            <p className="font-mono text-xs text-soft">Example round</p>
          </div>
          <p className="mt-4 rounded-control bg-mist px-4 py-3 text-lg">“{TEASER_PHRASE}”</p>
          <dl className="mt-4 grid grid-cols-2 gap-3 text-center">
            <div className="rounded-control border border-line px-3 py-2">
              <dt className="text-sm text-soft">Your guess</dt>
              <dd className="text-3xl font-semibold tabular-nums">{TEASER_GUESS}</dd>
            </div>
            <div className="rounded-control border border-brand-dark bg-brand-light/50 px-3 py-2">
              <dt className="text-sm text-brand-ink">Actual tokens</dt>
              <dd className="text-3xl font-semibold tabular-nums">{TEASER_PIECES.length}</dd>
            </div>
          </dl>
          <ol className="mt-4 flex flex-wrap gap-1.5" aria-label="Tokens">
            {TEASER_PIECES.map((piece, i) => (
              <li key={i}>
                <TokenChip text={piece} index={i} />
              </li>
            ))}
          </ol>
          <p className="mt-4 border-t border-line pt-3 text-sm text-soft">
            The time splits into pieces while “unbelievable” stays whole. Common words are cheap.
          </p>
          <p className="mt-1 font-mono text-[11px] text-soft">{TOKENIZER_LABEL}</p>
        </Card>
      </Container>
    </section>
  );
}
