/**
 * One dot per round: full marks, half marks, missed, current or upcoming. Each differs in shape as
 * well as color: solid, half filled, hollow, ringed and small.
 */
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
  const full = results.filter((share) => share >= 1).length;
  const missed = results.filter((share) => share <= 0).length;
  const summary = current ? `. ${full} right, ${current - full - missed} partly, ${missed} missed` : "";

  return (
    <div
      role="img"
      aria-label={`${label} ${Math.min(current + 1, total)} of ${total}${summary}`}
      className="flex shrink-0 items-center gap-1.5"
    >
      {Array.from({ length: total }, (_, i) => {
        const share = results[i];
        const look =
          share === undefined
            ? i === current
              ? "size-2.5 bg-ink ring-2 ring-ink/30"
              : "size-2 bg-line-strong"
            : share >= 1
              ? "size-3 bg-brand-ink"
              : share > 0
                ? "size-3 border-2 border-intermediate-ink bg-[linear-gradient(90deg,var(--color-intermediate-ink)_50%,transparent_50%)]"
                : "size-3 border-2 border-[#a5262f]";
        return <span key={i} className={`rounded-full ${look}`} />;
      })}
    </div>
  );
}
