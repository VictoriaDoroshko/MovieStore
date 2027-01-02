import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { TmdbLogo, TmdbVideo } from "../tmdb";

const fetchMock = vi.fn<(url: URL) => Promise<Response>>();
/** Requests for logos, apart from the others so that those can be counted. */
const imagesMock = vi.fn<(url: URL) => Promise<Response>>();
let tmdb: typeof import("../tmdb");

const json = (body: unknown, init?: ResponseInit) =>
  new Response(JSON.stringify(body), init);

const requestedLanguages = () =>
  fetchMock.mock.calls.map(([url]) => url.searchParams.get("language"));

beforeEach(async () => {
  imagesMock.mockImplementation(async () => json({ logos: [] }));
  vi.stubGlobal("fetch", (url: URL) =>
    url.pathname.endsWith("/images") ? imagesMock(url) : fetchMock(url),
  );
  vi.stubEnv("TMDB_TOKEN", "test-token");
  vi.spyOn(console, "error").mockImplementation(() => {});
  // A fresh module gives every test an empty cache.
  vi.resetModules();
  tmdb = await import("../tmdb.js");
});

afterEach(() => {
  fetchMock.mockReset();
  imagesMock.mockReset();
  vi.useRealTimers();
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
  vi.restoreAllMocks();
});

const video = (overrides: Partial<TmdbVideo>): TmdbVideo => ({
  key: "key",
  name: "Official Trailer",
  site: "YouTube",
  type: "Trailer",
  official: true,
  iso_639_1: "en",
  ...overrides,
});

const movie = {
  id: 603,
  title: "Матриця",
  original_title: "The Matrix",
  overview: "Опис",
  release_date: "1999-03-31",
  vote_average: 8.234,
  poster_path: "/poster.jpg",
  backdrop_path: null,
  runtime: 136,
  genres: [{ id: 28, name: "Бойовик" }],
  videos: { results: [video({ key: "trailer" })] },
  credits: {
    cast: [
      { id: 1, name: "Keanu Reeves", character: "Neo", profile_path: "/1.jpg" },
      { id: 2, name: "Extra", character: null, profile_path: null },
    ],
    crew: [
      { name: "Lana Wachowski", job: "Director" },
      { name: "Somebody Else", job: "Editor" },
    ],
  },
};

describe("language mapping", () => {
  it.each([
    ["uk", "uk-UA"],
    ["en", "en-US"],
    ["sk", "sk-SK"],
  ] as const)("maps %s to %s", (language, expected) => {
    expect(tmdb.toTmdbLanguage(language)).toBe(expected);
  });

  it.each(["de", "uk-UA", "", "toString", undefined, ["uk"]])(
    "rejects %j",
    (value) => {
      expect(tmdb.isLanguage(value)).toBe(false);
    },
  );
});

describe("pickTrailers", () => {
  const keys = (videos: TmdbVideo[]) =>
    tmdb.pickTrailers(videos, "uk").map(({ key }) => key);

  it("puts the requested language first, then English", () => {
    const other = video({ key: "other", iso_639_1: null });
    const en = video({ key: "en" });
    const uk = video({ key: "uk", iso_639_1: "uk" });

    expect(keys([other, en, uk])).toEqual(["uk", "en", "other"]);
  });

  it("puts an official trailer before an unofficial one", () => {
    const fanMade = video({ key: "fan", official: false, iso_639_1: "uk" });
    const official = video({ key: "official" });

    expect(keys([fanMade, official])).toEqual(["official", "fan"]);
  });

  it("uses teasers only when there is no trailer", () => {
    const teaser = video({ key: "teaser", type: "Teaser", iso_639_1: "uk" });
    const trailer = video({ key: "trailer", official: false });

    expect(keys([teaser, trailer])).toEqual(["trailer"]);
    expect(keys([teaser])).toEqual(["teaser"]);
  });

  it("skips other sites and types, and returns at most six", () => {
    expect(keys([video({ site: "Vimeo" }), video({ type: "Clip" })])).toEqual(
      [],
    );
    expect(keys(Array.from({ length: 9 }, () => video({})))).toHaveLength(6);
  });
});

describe("logos", () => {
  const logo = (file_path: string, iso_639_1: string | null): TmdbLogo => ({
    file_path,
    iso_639_1,
  });
  const page = { page: 1, total_pages: 1, results: [movie] };
  const logoUrls = (movies: { logoUrl: string | null }[]) =>
    movies.map(({ logoUrl }) => logoUrl);

  it("prefers the requested language, then English", () => {
    const logos = [logo("/en.png", "en"), logo("/uk.png", "uk")];

    expect(tmdb.pickLogo(logos, "uk")).toMatch(/\/w500\/uk\.png$/);
    expect(tmdb.pickLogo(logos, "sk")).toMatch(/\/w500\/en\.png$/);
    expect(tmdb.pickLogo([logo("/uk.png", "uk")], "en")).toBeNull();
  });

  it("asks for a PNG instead of an SVG", () => {
    expect(tmdb.pickLogo([logo("/en.svg", "en")], "en")).toMatch(/en\.png$/);
  });

  it("requests the logos of a movie once for all languages", async () => {
    fetchMock.mockImplementation(async () => json(page));
    imagesMock.mockImplementation(async () =>
      json({ logos: [logo("/en.png", "en"), logo("/uk.png", "uk")] }),
    );

    const uk = await tmdb.getTrending("uk");
    const en = await tmdb.getTrending("en");

    expect(logoUrls([...uk, ...en])).toEqual([
      "https://image.tmdb.org/t/p/w500/uk.png",
      "https://image.tmdb.org/t/p/w500/en.png",
    ]);
    expect(imagesMock).toHaveBeenCalledTimes(1);
  });

  it("returns the movies when the logos fail", async () => {
    fetchMock.mockResolvedValue(json(page));
    imagesMock.mockRejectedValue(new TypeError("fetch failed"));

    expect(logoUrls(await tmdb.getTrending("uk"))).toEqual([null]);
  });

  it("does not wait for slow logos longer than 3 seconds", async () => {
    vi.useFakeTimers();
    fetchMock.mockResolvedValue(json(page));
    imagesMock.mockReturnValue(new Promise(() => {}));

    const result = tmdb.getTrending("uk");
    await vi.advanceTimersByTimeAsync(3000);

    expect(logoUrls(await result)).toEqual([null]);
  });
});

describe("getMovie", () => {
  it("maps a translated movie without a second request", async () => {
    fetchMock.mockResolvedValue(json(movie));

    expect(await tmdb.getMovie(603, "uk")).toEqual({
      id: 603,
      slug: "603-the-matrix",
      title: "Матриця",
      overview: "Опис",
      posterUrl: "https://image.tmdb.org/t/p/w500/poster.jpg",
      backdropUrl: null,
      logoUrl: null,
      originalTitle: "The Matrix",
      trailers: [{ key: "trailer", name: "Official Trailer" }],
      genres: [{ id: 28, name: "Бойовик" }],
      rating: 8.2,
      year: 1999,
      runtime: 136,
      cast: [
        {
          id: 1,
          name: "Keanu Reeves",
          character: "Neo",
          photoUrl: "https://image.tmdb.org/t/p/w185/1.jpg",
        },
        { id: 2, name: "Extra", character: "", photoUrl: null },
      ],
      directors: ["Lana Wachowski"],
      price: 4.99,
      currency: "USD",
    });
    expect(requestedLanguages()).toEqual(["uk-UA"]);
    const [url] = fetchMock.mock.calls[0];
    expect(url.searchParams.get("include_adult")).toBe("false");
    expect(url.searchParams.get("include_video_language")).toBe("uk,en,null");
  });

  it("uses only the id as the slug of a title in another alphabet", async () => {
    fetchMock.mockResolvedValue(
      json({ ...movie, title: "Parasite", original_title: "기생충" }),
    );

    expect((await tmdb.getMovie(603, "en")).slug).toBe("603");
  });

  it("falls back to en-US for empty fields only", async () => {
    fetchMock
      .mockResolvedValueOnce(json({ ...movie, overview: "" }))
      .mockResolvedValueOnce(
        json({ ...movie, title: "The Matrix", overview: "English overview" }),
      );

    const result = await tmdb.getMovie(603, "sk");

    expect(requestedLanguages()).toEqual(["sk-SK", "en-US"]);
    expect(result.title).toBe("Матриця");
    expect(result.overview).toBe("English overview");
  });

  it("does not repeat an en-US request", async () => {
    fetchMock.mockResolvedValue(json({ ...movie, overview: "" }));

    expect((await tmdb.getMovie(603, "en")).overview).toBe("");
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });
});

describe("requests", () => {
  const page = { page: 1, total_pages: 500, results: [movie] };

  it("shares one request between parallel and later callers", async () => {
    fetchMock.mockImplementation(async () => json(page));

    await Promise.all([tmdb.getTrending("uk"), tmdb.getTrending("uk")]);
    await tmdb.getTrending("uk");
    expect(fetchMock).toHaveBeenCalledTimes(1);

    await tmdb.getTrending("en");
    expect(fetchMock).toHaveBeenCalledTimes(2);
  });

  it("refreshes after an hour and serves stale data if that fails", async () => {
    vi.useFakeTimers();
    fetchMock.mockResolvedValueOnce(json(page));
    const fresh = await tmdb.getTrending("uk");

    vi.advanceTimersByTime(60 * 60 * 1000);
    fetchMock.mockRejectedValueOnce(new TypeError("fetch failed"));

    expect(await tmdb.getTrending("uk")).toEqual(fresh);
    expect(fetchMock).toHaveBeenCalledTimes(2);
  });

  it("never runs more than 8 requests at once", async () => {
    let active = 0;
    let peak = 0;
    fetchMock.mockImplementation(async () => {
      active += 1;
      peak = Math.max(peak, active);
      await new Promise((resolve) => setTimeout(resolve, 1));
      active -= 1;
      return json(movie);
    });

    await Promise.all(
      Array.from({ length: 30 }, (_, index) => tmdb.getMovie(index + 1, "uk")),
    );

    expect(fetchMock).toHaveBeenCalledTimes(30);
    expect(peak).toBe(8);
  });

  it("retries once after a 429, waiting for Retry-After", async () => {
    vi.useFakeTimers();
    fetchMock
      .mockResolvedValueOnce(
        json({}, { status: 429, headers: { "retry-after": "2" } }),
      )
      .mockResolvedValueOnce(json(page));

    const result = tmdb.getTrending("uk");
    await vi.advanceTimersByTimeAsync(1999);
    expect(fetchMock).toHaveBeenCalledTimes(1);
    await vi.advanceTimersByTimeAsync(1);

    expect(await result).toHaveLength(1);
    expect(fetchMock).toHaveBeenCalledTimes(2);
  });

  it("reports an outage as 502, never logs the token, and recovers", async () => {
    fetchMock.mockRejectedValueOnce(
      new TypeError('"Bearer test-token" is an invalid header value'),
    );

    await expect(tmdb.getTrending("uk")).rejects.toMatchObject({
      status: 502,
      code: "catalog_unavailable",
      message: expect.not.stringContaining("test-token"),
    });
    const logged = JSON.stringify(vi.mocked(console.error).mock.calls);
    expect(logged).toContain("TypeError");
    expect(logged).not.toContain("test-token");

    fetchMock.mockResolvedValueOnce(json(page));
    expect(await tmdb.getTrending("uk")).toHaveLength(1);
  });

  it("caps totalPages and drops adult movies", async () => {
    fetchMock.mockResolvedValue(
      json({ ...page, results: [movie, { ...movie, id: 1, adult: true }] }),
    );

    const result = await tmdb.getMovies({ list: "popular" }, 1, "uk");

    expect(result.totalPages).toBe(5);
    expect(result.results.map(({ id }) => id)).toEqual([603]);
  });
});
