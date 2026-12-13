import type { ReactNode } from "react";

export default function SectionHeading({
  id,
  eyebrow,
  title,
  children,
  className = "",
}: {
  id?: string;
  eyebrow: string;
  title: string;
  /** Intro paragraph. */
  children?: ReactNode;
  className?: string;
}) {
  return (
    <div className={className}>
      <p className="flex items-center gap-2.5 font-mono text-xs font-semibold tracking-[0.14em] text-brand-ink uppercase">
        <span aria-hidden className="h-0 w-7 border-t-2 border-dashed border-brand-dark" />
        {eyebrow}
      </p>
      <h2 id={id} className="mt-3 text-[clamp(28px,3.6vw,42px)] leading-[1.1] font-semibold tracking-tight text-balance">
        {title}
      </h2>
      {children && <p className="mt-3 max-w-[58ch] text-lg leading-relaxed text-soft">{children}</p>}
    </div>
  );
}
