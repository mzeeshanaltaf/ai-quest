import type { ReactNode } from "react";
import { LEVELS, type LevelId } from "@/data/types";

export type PillTone = "neutral" | "brand" | LevelId;

const TONES: Record<PillTone, string> = {
  neutral: "bg-mist text-soft",
  brand: "bg-brand-light text-brand-ink",
  beginner: "bg-beginner-light text-beginner-ink",
  intermediate: "bg-intermediate-light text-intermediate-ink",
  advanced: "bg-advanced-light text-advanced-ink",
};

export default function Pill({
  tone = "neutral",
  className = "",
  children,
}: {
  tone?: PillTone;
  className?: string;
  children: ReactNode;
}) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold tracking-wide ${TONES[tone]} ${className}`}
    >
      {children}
    </span>
  );
}

export function LevelPill({ level, className }: { level: LevelId; className?: string }) {
  return (
    <Pill tone={level} className={className}>
      {LEVELS.find((l) => l.id === level)?.label}
    </Pill>
  );
}
