import { createFileRoute } from "@tanstack/react-router";
import { siteOrigin } from "@/lib/site";

export const Route = createFileRoute("/robots.txt")({
  server: {
    handlers: {
      GET: async ({ request }) => {
        const origin = siteOrigin(new URL(request.url).origin);
        const robots = `User-agent: *
Allow: /

Sitemap: ${origin}/sitemap.xml`;

        return new Response(robots, {
          headers: { "Content-Type": "text/plain" },
        });
      },
    },
  },
});
