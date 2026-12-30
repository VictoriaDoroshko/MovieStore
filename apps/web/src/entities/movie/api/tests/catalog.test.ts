import { afterEach, describe, expect, it, vi } from "vitest";
import { getMovie } from "@/entities/movie/api/catalog";

const mockApi = (response: () => Response) => {
  const fetchMock = vi.fn((_url: string) => Promise.resolve(response()));
  vi.stubGlobal("fetch", fetchMock);
  return fetchMock;
};

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("getMovie", () => {
  it.each(["603", "603-the-matrix", "603-%D0%BC%D0%B0%D1%82%D1%80"])(
    "takes the id from the start of %s",
    async (slug) => {
      const fetchMock = mockApi(() => Response.json({ id: 603 }));

      await expect(getMovie("uk", slug)).resolves.toEqual({ id: 603 });

      const url = new URL(fetchMock.mock.calls[0]?.[0] ?? "");
      expect(url.pathname).toBe("/catalog/movies/603");
      expect(url.searchParams.get("language")).toBe("uk");
    },
  );

  it.each(["matrix", "603abc", "0", "-603", ""])(
    "does not ask the API about %j",
    async (slug) => {
      const fetchMock = mockApi(() => Response.json({}));

      await expect(getMovie("en", slug)).resolves.toBeNull();
      expect(fetchMock).not.toHaveBeenCalled();
    },
  );

  it("gives null for an unknown movie", async () => {
    mockApi(() => new Response(null, { status: 404 }));
    await expect(getMovie("en", "999999999")).resolves.toBeNull();
  });

  it("fails when the API is down", async () => {
    mockApi(() => new Response(null, { status: 502 }));
    await expect(getMovie("en", "603")).rejects.toThrow("502");
  });
});
