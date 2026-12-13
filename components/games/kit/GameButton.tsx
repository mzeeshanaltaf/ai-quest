import { Check, X } from "lucide-react";
import type { ComponentProps } from "react";

export type ChoiceState = "idle" | "selected" | "correct" | "wrong" | "dim";

const STATES: Record<ChoiceState, string> = {
  idle: "border-line bg-white hover:border-line-strong hover:bg-mist",
  selected: "border-ink bg-ink text-white",
  correct: "border-brand-dark bg-brand-light",
  wrong: "border-[#e0606a] bg-[#ffe9e8]",
  dim: "border-line bg-white text-soft",
};

/** An answer choice in a game or a check. */
export default function GameButton({
  state = "idle",
  className = "",
  children,
  ...rest
}: Omit<ComponentProps<"button">, "type"> & { state?: ChoiceState }) {
  return (
    <button
      type="button"
      className={`flex min-h-12 items-center justify-center gap-2 rounded-control border-2 px-4 py-2 text-base leading-snug font-semibold transition-colors aria-disabled:cursor-default ${STATES[state]} ${className}`}
      {...rest}
    >
      {state === "correct" && <Check aria-label="Correct:" className="size-4 shrink-0 text-brand-ink" />}
      {state === "wrong" && <X aria-label="Wrong:" className="size-4 shrink-0 text-[#a5262f]" />}
      {children}
    </button>
  );
}
