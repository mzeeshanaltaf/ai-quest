"use client";

import ErrorScreen from "@/components/ui/ErrorScreen";
import { SITE_NAME } from "@/lib/seo";
import "./globals.css";

/** Replaces the root layout when the layout itself fails, so it brings its own document. */
export default function GlobalError(props: { error: unknown; retry: () => void }) {
  return (
    <html lang="en">
      <body className="font-sans">
        <title>{`Something went wrong | ${SITE_NAME}`}</title>
        <main>
          <ErrorScreen {...props} />
        </main>
      </body>
    </html>
  );
}
