import { env } from "@/shared/config/env";

const REVALIDATE_SECONDS = 60;
const TIMEOUT_MS = 10_000;

/** GET for Server Components, cached by Next.js. Client code uses `baseApi`. */
export async function apiGet<T>(
  path: string,
  params: Record<string, string>,
): Promise<T> {
  const query = new URLSearchParams(params);
  const response = await fetch(`${env.apiUrl}${path}?${query}`, {
    next: { revalidate: REVALIDATE_SECONDS },
    signal: AbortSignal.timeout(TIMEOUT_MS),
  });
  if (!response.ok) {
    throw new Error(`GET ${path} responded with ${response.status}`);
  }
  return (await response.json()) as T;
}
