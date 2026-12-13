import { Flag } from "lucide-react";
import type { Metadata } from "next";
import Button from "@/components/ui/Button";
import Container from "@/components/ui/Container";

export const metadata: Metadata = {
  title: "Your progress",
  robots: { index: false },
};

/** Placeholder: the dashboard with export, import and reset arrives in Phase 4. */
export default function ProgressPage() {
  return (
    <Container className="py-16 sm:py-24">
      <div className="mx-auto flex max-w-xl flex-col items-center rounded-card border border-dashed border-line-strong px-6 py-12 text-center">
        <span className="grid size-16 place-items-center rounded-full bg-brand-light">
          <Flag aria-hidden className="size-7 text-brand-ink" />
        </span>
        <h1 className="mt-5 text-3xl font-semibold tracking-tight">Your progress dashboard is on the way</h1>
        <p className="mt-3 leading-relaxed text-soft">
          Lessons, review scores and game bests will show up here. Everything is saved in this browser only.
        </p>
        <Button href="/learn" size="lg" className="mt-7">
          See the path
        </Button>
      </div>
    </Container>
  );
}
