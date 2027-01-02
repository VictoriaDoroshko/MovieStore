---
name: server-vs-client
description: Decide RSC vs Client Component in apps/web (App Router). Load before adding a page.tsx, layout.tsx, or any new component.
---

# Server vs Client components

Default to **Server**. Opt into Client only when you need one of the client-only capabilities.

## Server (no directive)

- Data fetching with `apiGet` from `@/shared/api/apiGet`. The storefront never talks to Firebase or TMDB directly, only to `apps/api`.
- Static markup and content that search engines read.
- ISR pages: `export const revalidate = 60;`.
- Locale and texts: `getLocale()` and `getTranslations()` from `next-intl/server`.
- Examples: `src/app/[locale]/page.tsx` (catalog), `src/app/[locale]/movie/[slug]/page.tsx` (movie page).

## Client (`"use client"` at the top)

- State, effects, Redux and RTK Query hooks.
- Event handlers (`onClick`, `onChange`, `onSubmit`).
- Browser APIs (`window`, `localStorage`, Intersection Observer).
- Third-party libs that touch `window` during import. Wrap in `dynamic(..., { ssr: false })` from inside a client file.
- Examples: `features/language/ui/LanguageSwitcher.tsx`, `widgets/hero/ui/heroSlider/HeroSlider.tsx`.

## Server fetches, Client renders

The home page hero works this way: `Hero.tsx` loads the movies on the server and passes them to `HeroSlider.tsx`, which handles the interaction. Keep this split: push `"use client"` down to the smallest leaf that needs it.

```tsx
// widgets/<name>/ui/Example.tsx (Server)
import { getLocale } from "next-intl/server";
import { getTrending } from "@/entities/movie";
import { ExampleSlider } from "./ExampleSlider"; // has "use client"

export async function Example() {
  const movies = await getTrending(await getLocale());
  return <ExampleSlider movies={movies} />;
}
```

## Anti-patterns

- `"use client"` on a layout or a page: this pulls the whole subtree into the client bundle.
- Importing a server-only module (`next-intl/server`, `fs`) from a client file.
