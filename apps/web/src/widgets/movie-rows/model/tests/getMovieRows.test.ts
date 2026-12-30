import { afterEach, describe, expect, it, vi } from "vitest";
import { getMovieRows } from "@/widgets/movie-rows/model/getMovieRows";

const movie = {
  id: 603,
  title: "The Matrix",
  backdropUrl: null,
  posterUrl: "https://image.tmdb.org/t/p/w500/matrix.jpg",
};
const movieWithoutPicture = { ...movie, id: 1920, posterUrl: null };

const mockApi = (handle: (url: URL) => Response) => {
  const fetchMock = vi.fn((url: string) =>
    Promise.resolve(handle(new URL(url))),
  );
  vi.stubGlobal("fetch", fetchMock);
  return fetchMock;
};

const respondWith = (
  url: URL,
  genres: { id: number; name: string }[],
  emptyGenre?: string,
) => {
  if (url.pathname === "/catalog/genres") return Response.json(genres);
  if (url.pathname === "/catalog/trending") {
    return Response.json([movieWithoutPicture, movie]);
  }
  const isEmpty = emptyGenre && url.searchParams.get("genre") === emptyGenre;
  return Response.json({
    page: 1,
    totalPages: 1,
    results: isEmpty ? [movieWithoutPicture] : [movieWithoutPicture, movie],
  });
};

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("getMovieRows", () => {
  it("puts the lists first, then the genres in our own order", async () => {
    const fetchMock = mockApi((url) =>
      respondWith(url, [
        { id: 35, name: "Комедія" },
        { id: 28, name: "Бойовик" },
        { id: 10752, name: "Військовий" },
      ]),
    );

    const rows = await getMovieRows("uk");

    expect(rows.map((row) => row.title)).toEqual([
      { list: "topTen" },
      { list: "popular" },
      { list: "topRated" },
      { genre: "Бойовик" },
      { genre: "Комедія" },
    ]);
    for (const [url] of fetchMock.mock.calls) {
      expect(new URL(url).searchParams.get("language")).toBe("uk");
    }
  });

  it("leaves out movies without a picture", async () => {
    mockApi((url) => respondWith(url, []));

    const [, popular] = await getMovieRows("en");

    expect(popular?.movies.map(({ id }) => id)).toEqual([603]);
  });

  it("keeps every movie in the top ten, so that the numbers are right", async () => {
    mockApi((url) => respondWith(url, []));

    const [topTen] = await getMovieRows("en");

    expect(topTen?.isRanked).toBe(true);
    expect(topTen?.movies.map(({ id }) => id)).toEqual([1920, 603]);
  });

  it("leaves out a row with nothing to show", async () => {
    mockApi((url) =>
      respondWith(
        url,
        [
          { id: 28, name: "Action" },
          { id: 35, name: "Comedy" },
        ],
        "28",
      ),
    );

    const rows = await getMovieRows("en");

    expect(rows.map((row) => row.key)).toEqual([
      "top_ten",
      "popular",
      "top_rated",
      "genre-35",
    ]);
  });

  it("fails when the API responds with an error", async () => {
    mockApi(() => new Response(null, { status: 502 }));

    await expect(getMovieRows("en")).rejects.toThrow("502");
  });
});
