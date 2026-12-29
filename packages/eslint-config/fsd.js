import { fileURLToPath } from "node:url";
import boundaries from "eslint-plugin-boundaries";

/**
 * Feature-Sliced Design layer boundaries.
 * Higher layers may import from lower layers; the reverse is forbidden.
 * Order (top → bottom): app → widgets → features → entities → shared.
 *
 * Expects FSD sources under `src/{app,widgets,features,entities,shared}`.
 *
 * @type {import("eslint").Linter.Config[]}
 */
export const fsdConfig = [
  {
    files: ["src/**/*.{ts,tsx,js,jsx}"],
    plugins: { boundaries },
    settings: {
      "boundaries/elements": [
        { type: "app", pattern: "src/app/**" },
        { type: "widgets", pattern: "src/widgets/*" },
        { type: "features", pattern: "src/features/*" },
        { type: "entities", pattern: "src/entities/*" },
        { type: "shared", pattern: "src/shared/*" },
      ],
      "boundaries/ignore": ["**/*.test.*", "**/*.spec.*"],
      // Resolves extensionless .ts/.tsx imports and the aliases from the
      // app's tsconfig.json. Without it violations pass silently. The full
      // path is needed because the app does not depend on the resolver.
      "import/resolver": {
        [fileURLToPath(
          import.meta.resolve("eslint-import-resolver-typescript"),
        )]: {},
      },
    },
    rules: {
      "boundaries/dependencies": [
        2,
        {
          default: "disallow",
          policies: [
            {
              from: { element: { type: "app" } },
              allow: {
                to: {
                  element: {
                    types: ["widgets", "features", "entities", "shared"],
                  },
                },
              },
            },
            {
              from: { element: { type: "widgets" } },
              allow: {
                to: { element: { types: ["features", "entities", "shared"] } },
              },
            },
            {
              from: { element: { type: "features" } },
              allow: { to: { element: { types: ["entities", "shared"] } } },
            },
            {
              from: { element: { type: "entities" } },
              allow: { to: { element: { type: "shared" } } },
            },
            {
              from: { element: { type: "shared" } },
              allow: { to: { element: { type: "shared" } } },
            },
          ],
        },
      ],
      "boundaries/no-unknown-files": 0,
      "no-restricted-imports": [
        2,
        {
          patterns: [
            {
              regex: "^\\.\\.(/|$)",
              message: "Use the @/ alias, so that the file can be moved.",
            },
          ],
        },
      ],
    },
  },
];
