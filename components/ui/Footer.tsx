import Link from "next/link";
import { FEEDBACK_EMAIL, PATHFINDER_URL, SITE_NAME, TAGLINE } from "@/lib/seo";
import Container from "./Container";
import { LogoMark } from "./Logo";

const linkClass = "inline-flex min-h-11 items-center rounded underline-offset-4 hover:underline";

export default function Footer() {
  return (
    <footer className="border-t border-line">
      <Container className="flex flex-wrap items-center justify-between gap-x-8 gap-y-3 py-6 text-sm text-soft">
        <div className="flex items-center gap-3">
          <LogoMark size={28} />
          <p>
            <span className="font-semibold text-ink">{SITE_NAME}</span> · {TAGLINE}
            <br />
            Free, no account, progress saved in your browser.
          </p>
        </div>
        <nav aria-label="Footer" className="flex flex-wrap gap-x-5">
          <Link href="/learn" className={linkClass}>
            AI Developer path
          </Link>
          <Link href="/progress" className={linkClass}>
            Progress
          </Link>
          <Link href="/about" className={linkClass}>
            About
          </Link>
          <a href={PATHFINDER_URL} target="_blank" rel="noopener" className={linkClass}>
            Pathfinder AI ↗
          </a>
          {FEEDBACK_EMAIL && (
            <a href={`mailto:${FEEDBACK_EMAIL}?subject=${encodeURIComponent(`${SITE_NAME} feedback`)}`} className={linkClass}>
              Send feedback
            </a>
          )}
        </nav>
      </Container>
    </footer>
  );
}
