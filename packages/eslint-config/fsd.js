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
      // Without this, extensionless .ts/.tsx imports do not resolve and
      // violations pass silently.
      "import/resolver": {
        node: { extensions: [".js", ".jsx", ".ts", ".tsx"] },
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
    },
  },
];
