import { defineConfig } from "vitest/config";

export default defineConfig({
  // Takes the @/ alias from tsconfig.json.
  resolve: { tsconfigPaths: true },
  // tsconfig keeps JSX as is for Next.js, so the tests compile it themselves.
  oxc: { jsx: { runtime: "automatic" } },
  test: {
    include: ["src/**/*.{test,spec}.{ts,tsx}"],
    environment: "jsdom",
    globals: true,
    // It imports "next/navigation", a path that Node cannot resolve by itself.
    server: { deps: { inline: ["next-intl"] } },
  },
});
