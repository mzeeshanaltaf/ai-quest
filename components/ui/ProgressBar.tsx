export default function ProgressBar({
  value,
  label,
  color = "var(--color-brand-bright)",
  className = "",
}: {
  /** 0–100. */
  value: number;
  /** Accessible name, e.g. "LLM Fundamentals progress". */
  label: string;
  color?: string;
  className?: string;
}) {
  const percent = Math.max(0, Math.min(100, value));
  return (
    <div
      role="progressbar"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={Math.round(percent)}
      className={`h-2.5 overflow-hidden rounded-full bg-[#eeedf3] ${className}`}
    >
      <div
        className="h-full rounded-full transition-[width] duration-500 motion-reduce:transition-none"
        style={{ width: `${percent}%`, background: color }}
      />
    </div>
  );
}
