import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod";

import { withEdgeCache } from "#/lib/edge-cache.server";
import { fetchLmscriptJson } from "#/lib/lmscript.server";

const SITE_ORIGIN = "https://flux-v2.nanika.moe";
// The most viewed 400 movies. lmscript allows 50 on a page at most.
const LIST_PAGES = 8;
const PAGE_SIZE = 50;

const movieListSchema = z.object({
  items: z.array(z.object({ id: z.coerce.number().int().positive() })).min(1),
});

async function loadMovieIds() {
  const pages = await Promise.all(
    Array.from({ length: LIST_PAGES }, (_, index) =>
      fetchLmscriptJson(`/movies?sort=-views&per-page=${PAGE_SIZE}&page=${index + 1}`),
    ),
  );
  return new Set(pages.flatMap((page) => movieListSchema.parse(page).items.map((item) => item.id)));
}

export const Route = createFileRoute("/sitemap.xml")({
  server: {
    handlers: {
      GET: ({ request }) =>
        withEdgeCache(request, async () => {
          try {
            const ids = await loadMovieIds();
            const urls = [`${SITE_ORIGIN}/`, ...[...ids].map((id) => `${SITE_ORIGIN}/movie/${id}`)];
            const xml = [
              '<?xml version="1.0" encoding="UTF-8"?>',
              '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
              ...urls.map((url) => `  <url><loc>${url}</loc></url>`),
              "</urlset>",
              "",
            ].join("\n");
            return new Response(xml, {
              headers: {
                "Content-Type": "application/xml; charset=utf-8",
                "Cache-Control": "public, max-age=86400",
              },
            });
          } catch (error) {
            console.error("sitemap", error);
            return new Response("The sitemap is not available right now", {
              status: 503,
              headers: { "Cache-Control": "no-store" },
            });
          }
        }),
    },
  },
});
