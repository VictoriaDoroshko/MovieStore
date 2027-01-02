---
name: zod-form-pattern
description: React Hook Form + Zod + optimistic mutation with rollback. Load before building a form that submits to RTK Query.
---

# Zod + RHF + optimistic rollback

`react-hook-form`, `@hookform/resolvers` and `zod` are added to `apps/web` with the first form (checkout).

One schema, two uses: Zod validator AND TS type via `z.infer`. The rules match the DTO in `apps/api/src/dto/`. Messages are translation keys, and the form translates them.

```ts
// features/checkout/model/checkoutSchema.ts
import { z } from "zod";

export const checkoutSchema = z.object({
  firstName: z.string().trim().min(1, "firstName").max(100, "firstName"),
  lastName: z.string().trim().min(1, "lastName").max(100, "lastName"),
  phoneNumber: z.string().regex(/^\+\d{7,15}$/, "phoneNumber"),
  email: z.string().email("email"),
});

export type CheckoutValues = z.infer<typeof checkoutSchema>;
```

Names may be in any alphabet: the store works in Ukrainian and Slovak too.

The form uses `zodResolver`:

```tsx
// features/checkout/ui/CheckoutForm.tsx
"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { useCreateOrderMutation } from "@/features/checkout/api/checkoutApi";
import {
  checkoutSchema,
  type CheckoutValues,
} from "@/features/checkout/model/checkoutSchema";

interface CheckoutFormProps {
  cartId: string;
  /** One UUID per attempt, kept until the order succeeds. */
  idempotencyKey: string;
}

export function CheckoutForm({ cartId, idempotencyKey }: CheckoutFormProps) {
  const form = useForm<CheckoutValues>({
    resolver: zodResolver(checkoutSchema),
  });
  const [createOrder] = useCreateOrderMutation();

  const onSubmit = form.handleSubmit(async (customer) => {
    // unwrap() throws if the request fails.
    await createOrder({ cartId, customer, idempotencyKey }).unwrap();
  });

  return <form onSubmit={onSubmit}>…</form>;
}
```

`createOrder` sends `idempotencyKey` as the `Idempotency-Key` header, which `POST /orders` requires.

## Optimistic mutation with rollback

Inside the endpoint definition:

```ts
clearCart: build.mutation<Cart, string>({
  query: (cartId) => ({ url: `/cart/${cartId}`, method: "DELETE" }),
  async onQueryStarted(cartId, { dispatch, queryFulfilled }) {
    const patch = dispatch(
      cartApi.util.updateQueryData("getCart", cartId, (draft) => {
        draft.items = [];
        draft.totalAmount = 0;
      }),
    );
    try {
      await queryFulfilled;
    } catch {
      patch.undo();
    }
  },
}),
```

Update the cache immediately and roll back when the request fails. Creating an order is not optimistic: wait for the server.
