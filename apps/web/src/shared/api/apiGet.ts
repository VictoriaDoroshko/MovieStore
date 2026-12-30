import { env } from "@/shared/config/env";

const REVALIDATE_SECONDS = 60;
const TIMEOUT_MS = 10_000;

export class ApiError extends Error {
  constructor(
    path: string,
    readonly status: number,
  ) {
    super(`GET ${path} responded with ${status}`);
    this.name = "ApiError";
  }
}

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
  if (!response.ok) throw new ApiError(path, response.status);
  return (await response.json()) as T;
}
