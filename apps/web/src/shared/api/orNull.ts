import { PHASE_PRODUCTION_BUILD } from "next/constants";

/**
 * On a running site an error must reach Next.js: it then keeps serving the last
 * good page. During a build and in development there is no such page.
 */
/* eslint-disable turbo/no-undeclared-env-vars -- Next.js sets both itself. */
const hasNoEarlierPage = () =>
  process.env.NODE_ENV === "development" ||
  process.env.NEXT_PHASE === PHASE_PRODUCTION_BUILD;
/* eslint-enable turbo/no-undeclared-env-vars */

/** The data, or null if the API is down and there is no earlier page to keep. */
export const orNull = <T>(data: Promise<T>): Promise<T | null> =>
  data.catch((error: unknown) => {
    if (!hasNoEarlierPage()) throw error;
    console.warn("The catalog API is not available:", error);
    return null;
  });
