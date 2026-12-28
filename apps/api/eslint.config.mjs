import { config } from "@repo/eslint-config/base";

/** @type {import("eslint").Linter.Config[]} */
export default [
  ...config,
  {
    // class-validator DTOs use TypeScript's experimental decorators.
    languageOptions: {
      parserOptions: {
        babelOptions: { parserOpts: { plugins: ["decorators-legacy"] } },
      },
    },
  },
  { ignores: ["dist/**", "node_modules/**"] },
];
