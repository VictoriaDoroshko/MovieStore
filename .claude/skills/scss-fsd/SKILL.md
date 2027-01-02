---
name: scss-fsd
description: SCSS module layout under FSD — global tokens vs colocated component styles. Load before writing or renaming a .scss file.
---

# SCSS in FSD

Two layers only: globals and modules. No per-feature mega-stylesheets.

## Globals

`apps/web/src/app/styles/`:

```
variables.scss    design tokens as CSS custom properties: colors, radius, gutter
globals.scss      resets, body defaults, imports variables.scss
components/       styles for @repo/ui, which ships class names without CSS
```

Imported once in `src/app/[locale]/layout.tsx`:

```ts
import "@/app/styles/globals.scss";
```

## Component modules

Colocated next to the component, same stem:

```
entities/movie/ui/movieCard/
  MovieCard.tsx
  MovieCard.module.scss
```

Usage:

```tsx
import styles from "./MovieCard.module.scss";
<div className={styles.card}>…</div>;
```

## Rules

- No global class names from a module — only via `.module.scss`.
- Colors come only from `var(--…)`, so that every theme and accent works. Accent-colored text uses `--accent-ink`.
- For media queries reuse a width that the project already has before adding a new one.
- Shared mixins live in `src/app/styles/mixins.scss` (create when the second component needs the same one, not before).
- No inline `style={}` except runtime-only values (`style={{ height: chart.height }}`).
