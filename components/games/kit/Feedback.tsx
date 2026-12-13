"use client";

import { Check, Info, X } from "lucide-react";
import { useEffect, useRef, type ReactNode } from "react";
import { announce } from "@/lib/announce";

export type FeedbackTone = "good" | "bad" | "info";

const TONES: Record<FeedbackTone, { box: string; title: string; Icon: typeof Check }> = {
  good: { box: "border-brand-dark bg-brand-light/50", title: "text-brand-ink", Icon: Check },
  bad: { box: "border-[#e0606a] bg-[#ffe9e8]", title: "text-[#a5262f]", Icon: X },
  info: { box: "border-line-strong bg-mist", title: "text-ink", Icon: Info },
};

/**
 * The explanation card shown after an answer. Its text is read out when it appears or changes, so
 * don't also wrap it in a live region.
 */
export default function Feedback({
  tone,
  title,
  silent = false,
  children,
}: {
  tone: FeedbackTone;
  title: ReactNode;
  /** For a card that restores an earlier answer: nothing new to read out. */
  silent?: boolean;
  children?: ReactNode;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const spoken = useRef("");
  const { box, title: titleClass, Icon } = TONES[tone];

  useEffect(() => {
    const element = ref.current;
    // A card inside a step that isn't on screen has nothing to say.
    if (silent || !element || element.closest("[hidden]")) return;
    const message = element.innerText.trim();
    if (message === spoken.current) return;
    spoken.current = message;
    announce(message);
  });

  return (
    <div ref={ref} className={`w-full rounded-control border px-4 py-3 text-base leading-relaxed motion-safe:animate-rise ${box}`}>
      <p className={`flex items-center gap-2 font-semibold ${titleClass}`}>
        <Icon aria-hidden className="size-4 shrink-0" />
        {title}
      </p>
      {children && <div className="mt-1">{children}</div>}
    </div>
  );
}
