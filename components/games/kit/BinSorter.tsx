"use client";

import { Check, X } from "lucide-react";
import { useId, useState, type DragEvent } from "react";
import Button from "@/components/ui/Button";
import Feedback from "./Feedback";
import GameButton from "./GameButton";
import { isRight, type SortBin, type SortCard } from "./sorting";

const DRAG_TYPE = "text/x-card";

/**
 * Sort cards into bins: tap a bin for the card in front, or drag it there (mouse only). Every card
 * gets feedback, and `onDone` runs from a button once all are placed.
 */
export default function BinSorter<B extends string>({
  bins,
  cards,
  question = "Where does this card belong?",
  doneLabel,
  onDone,
}: {
  bins: readonly SortBin<B>[];
  /** In the order they come up: shuffle before passing them in. */
  cards: readonly SortCard<B>[];
  question?: string;
  doneLabel: string;
  onDone: (placed: Record<string, B>) => void;
}) {
  const [placed, setPlaced] = useState<Record<string, B>>({});
  const [chosen, setChosen] = useState<string | null>(null);
  const [last, setLast] = useState<string | null>(null);
  const [over, setOver] = useState<B | null>(null);
  const cardId = useId();

  const left = cards.filter((c) => placed[c.id] === undefined);
  const lastCard = cards.find((c) => c.id === last);
  /** The selected card, or the next one in line, so a bin can be tapped straight away. */
  const selected = left.find((c) => c.id === chosen) ?? left[0];
  const columns = bins.length === 2 ? "sm:grid-cols-2" : "sm:grid-cols-3";

  const place = (id: string, bin: B) => {
    if (placed[id] !== undefined || !cards.some((c) => c.id === id)) return;
    setPlaced((p) => ({ ...p, [id]: bin }));
    setLast(id);
    setChosen(null);
  };

  const zone = (bin: B) => ({
    onDragOver: (e: DragEvent) => {
      if (!e.dataTransfer.types.includes(DRAG_TYPE)) return;
      e.preventDefault();
      setOver(bin);
    },
    onDragLeave: () => setOver(null),
    onDrop: (e: DragEvent) => {
      e.preventDefault();
      setOver(null);
      place(e.dataTransfer.getData(DRAG_TYPE), bin);
    },
  });

  const right = lastCard ? isRight(lastCard, placed[lastCard.id]) : false;

  return (
    <div className="flex flex-col gap-4">
      <p className="text-sm text-soft tabular-nums" role="status">
        {left.length === 0 ? "All sorted." : `${left.length} of ${cards.length} cards left`}
      </p>

      {selected && (
        <>
          <p className="font-semibold">{question}</p>
          <p
            id={cardId}
            draggable
            onDragStart={(e) => e.dataTransfer.setData(DRAG_TYPE, selected.id)}
            className="flex min-h-20 cursor-grab items-center justify-center rounded-card border-2 border-ink bg-intermediate-light/50 px-4 py-3 text-center text-lg leading-snug font-semibold"
          >
            {selected.text}
          </p>
          <div role="group" aria-label="Bins" className={`grid gap-2 ${columns}`}>
            {bins.map((bin) => (
              <GameButton
                key={bin.id}
                {...zone(bin.id)}
                className={`w-full flex-col gap-0.5 ${over === bin.id ? "outline-2 outline-ink" : ""}`}
                aria-describedby={cardId}
                onClick={() => place(selected.id, bin.id)}
              >
                <span>{bin.label}</span>
                {bin.hint && <span className="text-sm font-normal text-soft">{bin.hint}</span>}
              </GameButton>
            ))}
          </div>
        </>
      )}

      <div className="empty:hidden">
        {lastCard && (
          <Feedback
            key={lastCard.id}
            tone={right ? "good" : "bad"}
            title={
              right
                ? `Right: ${lastCard.text}`
                : `“${lastCard.text}” fits better under “${bins.find((b) => b.id === lastCard.bin)!.label}”`
            }
          >
            {lastCard.why}
          </Feedback>
        )}
      </div>

      {left.length > 1 && (
        <div>
          <p className="text-sm font-semibold text-soft">Or pick a different card</p>
          <ul className="mt-1 flex flex-wrap gap-2" aria-label="Cards to sort">
            {left
              .filter((card) => card.id !== selected.id)
              .map((card) => (
                <li key={card.id}>
                  <button
                    type="button"
                    draggable
                    onDragStart={(e) => e.dataTransfer.setData(DRAG_TYPE, card.id)}
                    onClick={() => setChosen(card.id)}
                    className="min-h-11 rounded-control border border-line bg-white px-3 py-1.5 text-left text-sm leading-snug hover:border-line-strong"
                  >
                    {card.text}
                  </button>
                </li>
              ))}
          </ul>
        </div>
      )}

      {Object.keys(placed).length > 0 && (
        <div className={`grid gap-2 ${columns}`}>
          {bins.map((bin) => (
            <div key={bin.id} className="rounded-control border border-dashed border-line-strong p-2">
              <p className="text-sm font-semibold">{bin.label}</p>
              <ul className="mt-1 flex flex-col gap-1" aria-label={`In “${bin.label}”`}>
                {cards
                  .filter((c) => placed[c.id] === bin.id)
                  .map((card) => (
                    <li key={card.id} className="flex items-start gap-1.5 text-sm leading-snug">
                      {isRight(card, bin.id) ? (
                        <Check aria-label="Right:" className="mt-0.5 size-4 shrink-0 text-brand-ink" />
                      ) : (
                        <X aria-label="Wrong:" className="mt-0.5 size-4 shrink-0 text-[#a5262f]" />
                      )}
                      {card.text}
                    </li>
                  ))}
              </ul>
            </div>
          ))}
        </div>
      )}

      {left.length === 0 && (
        <Button data-focus-next className="self-start" onClick={() => onDone(placed)}>
          {doneLabel}
        </Button>
      )}
    </div>
  );
}
