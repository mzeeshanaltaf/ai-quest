"use client";

import GameButton from "./GameButton";

/** A row of choices, exactly one of them on. */
export default function Choice<T extends string | number>({
  legend,
  options,
  value,
  onChange,
}: {
  legend: string;
  options: { value: T; label: string }[];
  value: T;
  onChange: (value: T) => void;
}) {
  return (
    <fieldset>
      <legend className="mb-1 font-semibold">{legend}</legend>
      <div className="flex flex-wrap gap-2">
        {options.map((o) => (
          <GameButton key={o.label} state={o.value === value ? "selected" : "idle"} aria-pressed={o.value === value} onClick={() => onChange(o.value)}>
            {o.label}
          </GameButton>
        ))}
      </div>
    </fieldset>
  );
}
