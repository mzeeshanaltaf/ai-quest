import type { ReactNode } from "react";

export default function ProgressRing({
  value,
  label,
  size = 56,
  stroke = 6,
  color = "var(--color-brand-bright)",
  children,
}: {
  /** 0–100. */
  value: number;
  label: string;
  size?: number;
  stroke?: number;
  color?: string;
  /** Centre content; defaults to the percentage. */
  children?: ReactNode;
}) {
  const percent = Math.max(0, Math.min(100, value));
  const radius = (size - stroke) / 2;
  const length = 2 * Math.PI * radius;
  return (
    <div
      role="progressbar"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={Math.round(percent)}
      className="relative inline-grid place-items-center"
      style={{ width: size, height: size }}
    >
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} aria-hidden className="-rotate-90">
        <circle cx={size / 2} cy={size / 2} r={radius} fill="none" stroke="#eeedf3" strokeWidth={stroke} />
        {percent > 0 && (
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="none"
            stroke={color}
            strokeWidth={stroke}
            strokeLinecap="round"
            strokeDasharray={length}
            strokeDashoffset={length * (1 - percent / 100)}
          />
        )}
      </svg>
      <span className="absolute text-xs font-semibold tabular-nums">{children ?? `${Math.round(percent)}%`}</span>
    </div>
  );
}
