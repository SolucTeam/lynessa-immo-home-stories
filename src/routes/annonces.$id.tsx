import { createFileRoute, Link, notFound, type ErrorComponentProps } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { useState } from "react";
import { ArrowLeft, Mail, MapPin, Phone } from "lucide-react";
import { formatPrice, listingQuery } from "@/lib/listings.queries";
import { jsonLd, listingSchema } from "@/lib/schema";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/annonces/$id")({
  loader: async ({ context, params }) => {
    if (!/^[0-9a-f-]{36}$/i.test(params.id)) throw notFound();
    const row = await context.queryClient.ensureQueryData(listingQuery(params.id));
    if (!row) throw notFound();
    return { id: params.id, title: row.title, city: row.city, image: row.images[0] ?? null };
  },
  head: ({ loaderData }) => {
    if (!loaderData)
      return {
        meta: [{ title: "Annonce — Lyness Immobilier" }, { name: "robots", content: "noindex" }],
      };
    const t = `${loaderData.title} à ${loaderData.city} — Lyness Immobilier`;
    const d = `Découvrez ${loaderData.title} à ${loaderData.city} avec Lyness Immobilier.`;
    const meta = [
      { title: t },
      { name: "description", content: d },
      { property: "og:title", content: t },
      { property: "og:description", content: d },
      { property: "og:type", content: "article" },
      { name: "twitter:card", content: "summary_large_image" },
    ];
    const url = process.env["SITE_URL"]
      ? `${process.env["SITE_URL"]}/annonces/${loaderData.id}`
      : null;
    if (url) {
      meta.push({ property: "og:url", content: url });
    }
    if (loaderData.image?.startsWith("https://")) {
      meta.push(
        { property: "og:image", content: loaderData.image },
        { name: "twitter:image", content: loaderData.image },
      );
    }
    return { meta, links: url ? [{ rel: "canonical", href: url }] : [] };
  },
  component: Detail,
  notFoundComponent: () => (
    <div className="mx-auto max-w-xl px-5 py-24 text-center">
      <h1 className="font-display text-4xl">Annonce introuvable</h1>
      <p className="mt-3 text-muted-foreground">Ce bien n'est plus disponible.</p>
      <Button asChild className="mt-6">
        <Link to="/annonces">Voir les annonces</Link>
      </Button>
    </div>
  ),
  errorComponent: ({ error }: ErrorComponentProps) => (
    <div className="mx-auto max-w-xl px-5 py-24 text-center">
      <h1 className="font-display text-3xl">Impossible d'afficher l'annonce</h1>
      <p className="mt-3 text-muted-foreground">
        {error instanceof Error ? error.message : "Réessayez plus tard."}
      </p>
    </div>
  ),
});

function Detail() {
  const { id } = Route.useParams();
  const { data } = useSuspenseQuery(listingQuery(id));
  const [active, setActive] = useState(0);
  if (!data) return null;
  const images = data.images;
  const main = images[active] ?? images[0];

  return (
    <div className="mx-auto max-w-7xl px-5 pt-6 sm:px-8">
      <script type="application/ld+json" dangerouslySetInnerHTML={jsonLd(listingSchema(data))} />
      <Link
        to="/annonces"
        className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground"
      >
        <ArrowLeft className="h-4 w-4" /> Retour aux annonces
      </Link>

      <div className="mt-6 grid gap-2 lg:grid-cols-[minmax(0,1fr)_160px]">
        <div className="aspect-[16/10] overflow-hidden bg-muted">
          {main ? (
            <img
              src={main}
              alt={data.title}
              fetchPriority="high"
              className="h-full w-full object-cover"
            />
          ) : (
            <div className="flex h-full items-center justify-center text-muted-foreground">
              Photo à venir
            </div>
          )}
        </div>
        {images.length > 1 && (
          <div className="flex gap-2 overflow-x-auto lg:flex-col">
            {images.map((src, i) => (
              <button
                key={src}
                type="button"
                onClick={() => setActive(i)}
                aria-label={`Photo ${i + 1}`}
                aria-current={i === active}
                className={cn(
                  "aspect-square w-20 shrink-0 overflow-hidden outline-offset-2 outline-accent transition lg:w-full",
                  i === active
                    ? "outline outline-2 outline-accent"
                    : "opacity-60 hover:opacity-100",
                )}
              >
                <img src={src} alt="" loading="lazy" className="h-full w-full object-cover" />
              </button>
            ))}
          </div>
        )}
      </div>

      <div className="mt-12 grid gap-12 lg:grid-cols-[minmax(0,1fr)_380px]">
        <div>
          <div className="flex flex-wrap gap-2">
            <span className="bg-secondary px-3 py-1 text-[11px] font-semibold uppercase tracking-widest">
              {data.transaction === "location" ? "À louer" : "À vendre"}
            </span>
            <span className="bg-secondary px-3 py-1 text-[11px] font-semibold uppercase tracking-widest">
              {data.property_type}
            </span>
          </div>
          <h1 className="mt-5 font-display text-4xl font-light tracking-tight sm:text-6xl">
            {data.title}
          </h1>
          <p className="mt-4 flex items-center gap-2 text-sm uppercase tracking-[0.18em] text-muted-foreground">
            <MapPin className="h-4 w-4" />
            {data.city}
          </p>

          <dl className="mt-10 grid grid-cols-3 divide-x divide-border border-y border-border">
            {[
              { v: `${data.surface} m²`, l: "Surface" },
              { v: String(data.rooms), l: "Pièces" },
              { v: String(data.bedrooms), l: "Chambres" },
            ].map(({ v, l }) => (
              <div key={l} className="px-4 py-6 text-center sm:py-8">
                <dd className="font-display text-2xl font-light tabular-nums sm:text-4xl">{v}</dd>
                <dt className="mt-1 text-[11px] uppercase tracking-[0.2em] text-muted-foreground">
                  {l}
                </dt>
              </div>
            ))}
          </dl>

          <h2 className="mt-12 font-display text-3xl font-light">Description</h2>
          <p className="mt-4 whitespace-pre-line leading-relaxed text-muted-foreground">
            {data.description || "Description à venir."}
          </p>
        </div>

        <aside className="h-fit border border-border bg-card p-7 lg:sticky lg:top-24">
          <p className="text-[11px] font-semibold uppercase tracking-[0.28em] text-muted-foreground">
            Prix
          </p>
          <p className="mt-2 font-display text-3xl font-medium tabular-nums sm:text-4xl">
            {formatPrice(data.price, data.transaction)}
          </p>
          <div className="mt-8 space-y-2">
            <Button
              asChild
              size="lg"
              className="w-full bg-accent text-xs font-semibold uppercase tracking-widest text-accent-foreground hover:bg-accent/90"
            >
              <a
                href={`mailto:sylla.sara@yahoo.fr?subject=${encodeURIComponent(`Demande de visite : ${data.title}`)}`}
              >
                <Mail className="h-4 w-4" /> Demander une visite
              </a>
            </Button>
            <Button
              asChild
              size="lg"
              variant="outline"
              className="w-full text-xs font-semibold uppercase tracking-widest"
            >
              <a href="tel:+2250713808504">
                <Phone className="h-4 w-4" /> 07 13 80 85 04
              </a>
            </Button>
          </div>
          <p className="mt-5 text-center text-xs text-muted-foreground">Réponse sous 24h ouvrées</p>
        </aside>
      </div>
    </div>
  );
}
