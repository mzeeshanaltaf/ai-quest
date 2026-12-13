"use client";

import { RotateCcw } from "lucide-react";
import { useEffect } from "react";
import Button from "./Button";
import Container from "./Container";

/** What both error boundaries show. Saved progress isn't touched by a crash, and the text says so. */
export default function ErrorScreen({ error, retry }: { error: unknown; retry: () => void }) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <Container className="flex flex-col items-center py-20 text-center">
      <h1 className="text-[clamp(30px,5vw,44px)] leading-[1.08] font-semibold tracking-tight">Something went wrong</h1>
      <p className="mt-3 max-w-md text-lg leading-relaxed text-soft">
        This page hit an error. Your saved progress is safe. Try again, or head back to the start.
      </p>
      <div className="mt-7 flex flex-wrap justify-center gap-3">
        <Button size="lg" onClick={retry}>
          <RotateCcw aria-hidden className="size-5" />
          Try again
        </Button>
        {/* A full page load, so a broken client state doesn't follow. */}
        {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
        <a href="/" className="inline-flex min-h-12 items-center rounded-control px-4 font-semibold underline underline-offset-4">
          Back to the start
        </a>
      </div>
    </Container>
  );
}
