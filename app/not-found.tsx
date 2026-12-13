import type { Metadata } from "next";
import Button from "@/components/ui/Button";
import Container from "@/components/ui/Container";

export const metadata: Metadata = { title: "Page not found" };

export default function NotFound() {
  return (
    <Container className="flex flex-col items-center py-20 text-center sm:py-28">
      <p className="font-mono text-sm font-semibold text-brand-ink">404</p>
      <h1 className="mt-3 text-[clamp(32px,5vw,48px)] leading-tight font-semibold tracking-tight">Off the trail</h1>
      <p className="mt-3 max-w-[44ch] text-lg leading-relaxed text-soft">
        This page doesn&apos;t exist, or that topic isn&apos;t open yet.
      </p>
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <Button href="/learn" size="lg">
          See the path
        </Button>
        <Button href="/" variant="secondary" size="lg">
          Back home
        </Button>
      </div>
    </Container>
  );
}
