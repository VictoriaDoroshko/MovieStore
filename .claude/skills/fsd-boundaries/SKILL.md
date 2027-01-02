---
name: fsd-boundaries
description: Enforce FSD layer imports in apps/web. Load before adding a file under src/ or wiring an import across layers.
---

# FSD boundaries

See [docs/CONVENTIONS.md](../../../docs/CONVENTIONS.md) for the full picture. Quick reference:

```
app → widgets → features → entities → shared
```

A layer may import from strictly lower layers. `shared → shared` is fine. Everything else is a boundary violation, and the lint rule in [fsd.js](../../../packages/eslint-config/fsd.js) rejects it.

Import with the `@/` alias, never with `../`. `./` is only for files in the same folder or below it.

## Allowed

```ts
// features/cart/ui/AddToCartButton.tsx
import { Button } from "@repo/ui/Button"; // external package
import type { MovieSummary } from "@/entities/movie"; // lower layer
import { useAddToCartMutation } from "@/features/cart/api/cartApi"; // same slice
```

## Forbidden

```ts
// entities/movie/ui/movieCard/MovieCard.tsx
import { openDrawer } from "@/features/cart"; // ✗ entities → features
```

Fix: move the UI that needs the action to a higher layer (a feature or a widget) and pass it to the entity as a prop. Entities stay pure.

## Slice internal layout

```
features/<slice>/
  api/<slice>Api.ts     RTK Query endpoints
  model/                slice, hooks, selectors, types
  ui/                   React components
  lib/                  pure helpers (if any)
  index.ts              the public API of the slice: export only what others use
```

Never import one feature from another. Compose them in a widget or a page, move shared code to `entities` or `shared`, or read the store through a selector.
