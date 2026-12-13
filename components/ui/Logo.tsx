import { SITE_NAME } from "@/lib/seo";

/** A quest flag at the end of a dotted trail. `app/icon.svg` draws the same mark. */
export function LogoMark({ size = 34 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" aria-hidden className="shrink-0">
      <rect width="32" height="32" rx="9" fill="#1f1c2c" />
      <path
        d="M7 25.5c5 0 3-6 8-6s2.5 3.5 5 3.5"
        fill="none"
        stroke="#7fd99a"
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeDasharray="0.1 4"
      />
      <path d="M20 23V7" stroke="#ffffff" strokeWidth="2.2" strokeLinecap="round" />
      <path d="M20 7l7 3.6-7 3.9z" fill="#38c86b" />
      <circle cx="20" cy="23" r="2" fill="#ffffff" />
    </svg>
  );
}

export default function Logo() {
  return (
    <span className="flex items-center gap-2.5 text-lg font-semibold tracking-tight">
      <LogoMark />
      {SITE_NAME}
    </span>
  );
}
