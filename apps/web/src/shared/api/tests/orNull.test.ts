import { PHASE_PRODUCTION_BUILD } from "next/constants";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { orNull } from "@/shared/api/orNull";

const failure = () => Promise.reject(new Error("502"));

beforeEach(() => {
  vi.spyOn(console, "warn").mockImplementation(() => {});
});

afterEach(() => {
  vi.unstubAllEnvs();
  vi.restoreAllMocks();
});

describe("orNull", () => {
  it("passes the data through", async () => {
    await expect(orNull(Promise.resolve([1]))).resolves.toEqual([1]);
  });

  it("lets the error through on a running site", async () => {
    vi.stubEnv("NODE_ENV", "production");
    await expect(orNull(failure())).rejects.toThrow("502");
  });

  it("gives null during a build and in development", async () => {
    vi.stubEnv("NODE_ENV", "development");
    await expect(orNull(failure())).resolves.toBeNull();

    vi.stubEnv("NODE_ENV", "production");
    vi.stubEnv("NEXT_PHASE", PHASE_PRODUCTION_BUILD);
    await expect(orNull(failure())).resolves.toBeNull();
  });
});
