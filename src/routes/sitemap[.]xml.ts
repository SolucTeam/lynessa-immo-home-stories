import { createFileRoute } from "@tanstack/react-router";
import { publicClient } from "@/lib/listings.server";
import { absoluteUrl } from "@/lib/site";

export const Route = createFileRoute("/sitemap.xml")({
  server: {
    handlers: {
      GET: async ({ request }) => {
        const origin = new URL(request.url).origin;
        let listings: Array<{ id: string }> = [];
        try {
          const { data } = await publicClient()
            .from("listings")
            .select("id")
            .order("created_at", { ascending: false });
          listings = data ?? [];
        } catch (e) {
          console.error("Sitemap: annonces indisponibles", e);
        }

        const staticPages = [
          { loc: absoluteUrl("/", origin), changefreq: "daily", priority: "1.0" },
          { loc: absoluteUrl("/annonces", origin), changefreq: "daily", priority: "0.9" },
          { loc: absoluteUrl("/contact", origin), changefreq: "monthly", priority: "0.5" },
        ];
        const listingPages = listings.map((l) => ({
          loc: absoluteUrl(`/annonces/${l.id}`, origin),
          changefreq: "weekly",
          priority: "0.8",
        }));

        const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${[...staticPages, ...listingPages]
  .map(
    (u) => `  <url>
    <loc>${u.loc}</loc>
    <changefreq>${u.changefreq}</changefreq>
    <priority>${u.priority}</priority>
  </url>`,
  )
  .join("\n")}
</urlset>`;

        return new Response(sitemap, {
          headers: { "Content-Type": "application/xml" },
        });
      },
    },
  },
});
