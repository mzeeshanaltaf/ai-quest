import type { NextConfig } from "next";

// Cache Components stays off: every route is statically generated, and `/learn/[topic]`
// relies on `dynamicParams = false`, which is not available with it enabled.
const nextConfig: NextConfig = {
  turbopack: {
    root: __dirname,
  },
};

export default nextConfig;
