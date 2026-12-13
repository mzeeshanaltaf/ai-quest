"use client";

import dynamic from "next/dynamic";

/** Client-only, so neither the demo nor the tokenizer blocks the first paint. */
const TokenChipper = dynamic(() => import("./TokenChipper"), {
  ssr: false,
  loading: () => (
    <div className="grid h-full place-items-center rounded-card border border-line bg-white p-5 shadow-lift">
      <p className="text-soft">Loading the token demo…</p>
    </div>
  ),
});

export default function TokenChipperLazy() {
  return <TokenChipper />;
}
