/** One dot per round: full marks, half marks, missed, current or upcoming. */
export default function ProgressDots({
  results,
  total,
  label = "Round",
}: {
  /** Score share (0–1) of each finished round. */
  results: readonly number[];
  total: number;
  label?: string;
}) {
  const current = results.length;
  return (
    <div
      role="img"
      aria-label={`${label} ${Math.min(current + 1, total)} of ${total}`}
      className="flex shrink-0 items-center gap-1.5"
    >
      {Array.from({ length: total }, (_, i) => {
        const share = results[i];
        const color =
          share === undefined
            ? i === current
              ? "bg-ink"
              : "bg-line"
            : share >= 1
              ? "bg-brand-dark"
              : share > 0
                ? "bg-intermediate-dark"
                : "bg-[#e0606a]";
        return <span key={i} className={`size-2.5 rounded-full ${color}`} />;
      })}
    </div>
  );
}
