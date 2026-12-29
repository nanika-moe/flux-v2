import { describe, expect, test } from "vitest";
import { getSubtitleProxyUrl, normalizeHomeSections, normalizeMovieDetail } from "./lmscript";

describe("lmscript normalizers", () => {
  test("normalizes featured home sections into movie cards", () => {
    const sections = normalizeHomeSections([
      {
        id: 1,
        title: "Featured Movies",
        code: "featured_movies",
        items: [
          {
            id: 42,
            title: "Flux Movie",
            year: 2026,
            poster: {
              w100: "https://example.com/p/w100/poster.webp",
              w500: "https://example.com/p/w500/poster.webp",
            },
            backdrop: {
              w780: "https://example.com/b/w780/backdrop.webp",
              w1280: "https://example.com/b/w1280/backdrop.webp",
            },
          },
          { id: 43, title: "No Images", poster: "", backdrop: null },
        ],
      },
    ]);

    expect(sections).toHaveLength(1);
    expect(sections[0]?.items[0]).toMatchObject({
      id: 42,
      title: "Flux Movie",
      year: 2026,
      posterUrl: "/p/w500/poster.webp",
      backdropUrl: "/b/w1280/backdrop.webp",
    });
    expect(sections[0]?.items[1]).toMatchObject({ posterUrl: "", backdropUrl: "" });
  });

  test("normalizes detail streams and subtitle proxy urls", () => {
    const movie = normalizeMovieDetail({
      id: 99,
      title: "Playback Test",
      cast: [{ id: 7, full_name: "Michael Keaton", hero: "Batman", role: "actor" }],
      streams: {
        "1080p": "https://cdn.example.com/video-1080.m3u8",
        "720p": "https://cdn.example.com/video-720.m3u8",
      },
      subtitles: [
        {
          id: 648795,
          language: "Arabic",
          url: "https://example.com/captions/ar.vtt",
        },
        {
          id: 648799,
          language: "Bulgarian",
          url: "https://example.com/captions/bg.vtt",
        },
      ],
    });

    expect(movie.cast[0]).toMatchObject({ name: "Michael Keaton", character: "Batman" });
    expect(movie.streams[0]?.label).toBe("1080p");
    expect(movie.streams[0]?.url).toBe("https://cdn.example.com/video-1080.m3u8");
    expect(movie.subtitles).toHaveLength(2);
    expect(movie.subtitles[0]?.proxyUrl).toBe("/api/subtitles?movieId=99&subtitleId=648795");
  });

  test("builds same-origin subtitle proxy urls", () => {
    expect(getSubtitleProxyUrl(99, "sub-en")).toBe("/api/subtitles?movieId=99&subtitleId=sub-en");
  });
});
