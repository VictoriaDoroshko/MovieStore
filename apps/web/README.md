# web

The MovieStore storefront: Next.js 16 (App Router), Feature-Sliced Design, `next-intl`.

## Run

From the repo root:

```sh
pnpm turbo run dev      # web on http://localhost:3000 and api on http://localhost:5001
pnpm --filter web test
```

## Structure

- `src/app/[locale]/`: pages, layout, error and not-found pages for `/en`, `/uk` and `/sk`
- `src/app/providers/`, `src/app/styles/`: theme provider, design tokens and global styles
- `src/proxy.ts`: redirects a URL without a locale
- `src/widgets/`, `src/features/`, `src/entities/`, `src/shared/`: the lower FSD layers

The rules are in [docs/CONVENTIONS.md](../../docs/CONVENTIONS.md).
