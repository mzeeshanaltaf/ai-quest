/** The 1200×630 social share card, drawn at build time with the font bundled in `next/og`. */
import { ImageResponse } from "next/og";
import { SITE_NAME, TAGLINE } from "@/lib/seo";

export const SHARE_SIZE = { width: 1200, height: 630 };

const INK = "#1f1c2c";
const SOFT = "#5f5a72";

/** The logo mark from `components/ui/Logo.tsx`. */
export function ShareMark({ size }: { size: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32">
      <rect width="32" height="32" rx="9" fill={INK} />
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

export interface ShareCardProps {
  /** Small line above the title, e.g. "LLM Fundamentals · Beginner". */
  eyebrow: string;
  title: string;
  body: string;
  /** Band and eyebrow colors; default to the brand green. */
  accent?: string;
  accentInk?: string;
}

export function shareCard({ eyebrow, title, body, accent = "#7fd99a", accentInk = "#1d7040" }: ShareCardProps) {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          background: "#ffffff",
          color: INK,
        }}
      >
        <div style={{ display: "flex", height: 20, background: accent }} />
        <div style={{ display: "flex", flexDirection: "column", flexGrow: 1, justifyContent: "center", padding: "0 80px" }}>
          <div style={{ display: "flex", fontSize: 30, color: accentInk }}>{eyebrow}</div>
          <div style={{ display: "flex", marginTop: 18, fontSize: title.length > 24 ? 68 : 84, lineHeight: 1.08, letterSpacing: -2 }}>
            {title}
          </div>
          <div style={{ display: "flex", marginTop: 26, maxWidth: 960, fontSize: 34, lineHeight: 1.35, color: SOFT }}>{body}</div>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 20, padding: "0 80px 56px" }}>
          <ShareMark size={64} />
          <div style={{ display: "flex", fontSize: 32 }}>{SITE_NAME}</div>
          {title !== TAGLINE && <div style={{ display: "flex", fontSize: 28, color: SOFT }}>{TAGLINE}</div>}
        </div>
      </div>
    ),
    SHARE_SIZE,
  );
}
