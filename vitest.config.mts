import { defineConfig } from "vitest/config";

export default defineConfig({
  // Vite reads the `@/*` alias from tsconfig.json itself.
  resolve: { tsconfigPaths: true },
  test: {
    // Logic tests run in node; the store test opts into jsdom with a file comment.
    environment: "node",
    include: ["**/*.test.{ts,tsx}"],
    exclude: ["node_modules/**", ".next/**"],
  },
});
