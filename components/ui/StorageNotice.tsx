"use client";

import { TriangleAlert } from "lucide-react";
import { useSyncExternalStore } from "react";
import { progressStorage } from "@/lib/safeStorage";
import Container from "./Container";

/** Shown when the browser won't store progress. The app still works; nothing survives a reload. */
export default function StorageNotice() {
  const unsaved = useSyncExternalStore(
    progressStorage.subscribe,
    () => !progressStorage.isPersisting(),
    () => false,
  );

  return (
    <div role="status">
      {unsaved && (
        <div className="border-b border-intermediate-dark/40 bg-intermediate-light">
          <Container className="flex items-center gap-2.5 py-2 text-sm">
            <TriangleAlert aria-hidden className="size-4 shrink-0 text-intermediate-ink" />
            <p>
              Progress won&apos;t be saved: your browser is blocking storage or it is full. Everything else works until you
              close or reload the page.
            </p>
          </Container>
        </div>
      )}
    </div>
  );
}
