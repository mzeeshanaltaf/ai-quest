"use client";

import ErrorScreen from "@/components/ui/ErrorScreen";

export default function Error(props: { error: unknown; retry: () => void }) {
  return <ErrorScreen {...props} />;
}
