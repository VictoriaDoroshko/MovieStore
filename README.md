# MovieStore

A demo online movie store: a catalog with live data from TMDB, in three languages (English, Ukrainian, Slovak), with light and dark themes. It is a rewrite of an older React 18 single-page app as a Next.js and Express monorepo, built together with AI coding tools. Prices are made up and nothing is really sold.

![MovieStore home page: a hero slider with a trending movie and the "Top 10 this week" row](docs/images/home.jpg)

**Status:** the catalog and a basic movie page work. The API already supports the cart and orders; their pages in the storefront come next.

## AI workflow

The code is written with Claude Code. The rules it follows are kept in the repository, next to the code.

| File                                       | Role                                                                                                    |
| ------------------------------------------ | ------------------------------------------------------------------------------------------------------- |
| [docs/CONVENTIONS.md](docs/CONVENTIONS.md) | The single source of truth: architecture, state, forms, styles, tests, commits                          |
| [CLAUDE.md](CLAUDE.md)                     | What Claude Code reads first: a map of the workspace, commands, guardrails, and which skill to use when |
| [.claude/skills/](.claude/skills)          | Short recipes for one kind of task each, such as adding an API route, an RTK Query endpoint or a form   |
| [.cursor/rules/](.cursor/rules)            | The same rules for Cursor                                                                               |

Skills and Cursor rules refer to the conventions instead of replacing them. When a rule changes, `CONVENTIONS.md` changes first.

### From task to merge

1. **Plan.** A feature is split into small pull requests before any code is written.
2. **Branch.** Each pull request has its own branch, such as `feat/web-add-hero`.
3. **Code.** Claude Code loads the skill for that area and makes the changes.
4. **Review.** A person reads the diff. Nothing is committed without their approval.
5. **Local checks.** Git hooks format the staged files, check the commit message, and run types, lint and tests before a push.
6. **CI.** GitHub Actions runs lint, types, tests and the build on every pull request.
7. **Merge** into `main`.

Important rules are also checked by tools, so they do not depend on the AI remembering them: ESLint rejects imports that break the Feature-Sliced Design layers, and commitlint rejects badly formatted commit messages.

## Stack

- **Storefront:** Next.js 16 (App Router), React 19, Redux Toolkit, next-intl, SCSS modules, Feature-Sliced Design
- **API:** Express, Firebase (Firestore), TMDB as the source of movies
- **Tooling:** TypeScript, Turborepo, pnpm, Vitest, ESLint, Prettier, Husky, GitHub Actions

```
apps/web                     storefront, port 3000
apps/api                     REST API, port 5001
apps/docs                    future showcase of the UI components, port 3001
packages/ui                  shared React components
packages/eslint-config       ESLint presets, including the layer rules
packages/typescript-config   tsconfig presets
```

## Run it locally

You need Node 26, pnpm 11, a Firebase project with Firestore, and a free [TMDB](https://www.themoviedb.org/settings/api) "API Read Access Token".

1. Install the dependencies and create the API settings file:

   ```sh
   pnpm install
   cp apps/api/.env.example apps/api/.env.local
   ```

2. Fill in `FIREBASE_DATABASE_URL`, `TMDB_TOKEN` and `WEB_ORIGIN` in `apps/api/.env.local`.
3. Save the Firebase service account key as `apps/api/serviceAccountKey.json`. Git ignores both files: never commit them.
4. Start everything:

   ```sh
   pnpm dev
   ```

The store opens at [localhost:3000](http://localhost:3000). The endpoints are described in the [API README](apps/api/README.md).

| Command            | What it does                    |
| ------------------ | ------------------------------- |
| `pnpm dev`         | Start all apps                  |
| `pnpm build`       | Build all apps                  |
| `pnpm test`        | Run the tests                   |
| `pnpm lint`        | Run ESLint with the layer rules |
| `pnpm check-types` | Check the types                 |
| `pnpm format`      | Format the code with Prettier   |

---

This product uses the TMDB API but is not endorsed or certified by TMDB.
