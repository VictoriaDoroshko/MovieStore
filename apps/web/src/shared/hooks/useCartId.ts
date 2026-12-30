"use client";

import { useSyncExternalStore } from "react";
import { getOrCreateCartId, subscribeCartId } from "@/shared/lib/cartId";

const getServerSnapshot = () => undefined;

/** `undefined` on the server and during hydration; pass `skip: !cartId`. */
export const useCartId = (): string | undefined =>
  useSyncExternalStore(subscribeCartId, getOrCreateCartId, getServerSnapshot);
