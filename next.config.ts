import createMDX from "@next/mdx";
import type { NextConfig } from "next";
import { join } from "node:path";

// Cache Components stays off: every route is statically generated, and `/learn/[topic]`
// relies on `dynamicParams = false`, which is not available with it enabled.
const nextConfig: NextConfig = {
  pageExtensions: ["js", "jsx", "md", "mdx", "ts", "tsx"],
  turbopack: {
    root: __dirname,
  },
};

// Turbopack takes remark plugins by string only. The path must be absolute: `@next/mdx` resolves
// it from the folder of the MDX file being compiled.
const withMDX = createMDX({
  options: {
    remarkPlugins: [join(__dirname, "lib", "mdx", "remark-step-index.mjs")],
  },
});

export default withMDX(nextConfig);
