---
name: rtk-query-pattern
description: Shape of an RTK Query endpoint with tags and cache invalidation. Load before adding or editing a *Api.ts file.
---

# RTK Query pattern

RTK Query is for client-side data such as the cart. Server Components read the catalog with `apiGet` instead (see [server-vs-client](../server-vs-client/SKILL.md)).

There is one base API, `apps/web/src/shared/api/baseApi.ts`. Each feature injects its endpoints:

```ts
// features/cart/api/cartApi.ts
import type { Cart } from "@/features/cart/model/types";
import { baseApi } from "@/shared/api/baseApi";

export const cartApi = baseApi.injectEndpoints({
  endpoints: (build) => ({
    getCart: build.query<Cart, string>({
      query: (cartId) => `/cart/${cartId}`,
      providesTags: (_result, _error, cartId) => [{ type: "Cart", id: cartId }],
    }),
    addToCart: build.mutation<Cart, { cartId: string; movieId: number }>({
      query: (body) => ({ url: "/cart", method: "POST", body }),
      invalidatesTags: (_result, _error, { cartId }) => [
        { type: "Cart", id: cartId },
      ],
    }),
  }),
});

export const { useGetCartQuery, useAddToCartMutation } = cartApi;
```

## Rules

- One slice = one `*Api.ts`. Never dump endpoints into a single god-api.
- Tags are typed through `tagTypes` in `baseApi.ts`. Add a new tag there first, then use it.
- `providesTags` must return the same tag that the matching `invalidatesTags` targets, or invalidation silently misses.
- Response types match the API: see [apps/api/README.md](../../../apps/api/README.md).
- For optimistic updates use `onQueryStarted` with `updateQueryData` and undo the patch on failure. The pattern is in [zod-form-pattern](../zod-form-pattern/SKILL.md).
- Never catch and swallow errors in a query: let RTK Query surface them so the UI can show the right state.
