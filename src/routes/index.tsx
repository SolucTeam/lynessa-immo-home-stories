import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { useState } from "react";
import { ArrowRight, Search } from "lucide-react";
import { listingsQuery } from "@/lib/listings.queries";
import { canonicalLink } from "@/lib/site";
import { realEstateAgentSchema } from "@/lib/schema";
import { ListingCard } from "@/components/site/ListingCard";
import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Lyness Immobilier — Trouvez le bien qui vous ressemble" },
      {
        name: "description",
        content:
          "Découvrez les maisons et appartements à vendre ou à louer de l'agence Lyness Immobilier.",
      },
      { property: "og:title", content: "Lyness Immobilier — Trouvez le bien qui vous ressemble" },
      {
        property: "og:description",
        content: "Maisons et appartements à vendre ou à louer, sélectionnés par Lyness Immobilier.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
    links: process.env["SITE_URL"] ? [canonicalLink("/")] : [],
  }),
  loader: ({ context }) => context.queryClient.ensureQueryData(listingsQuery()),
  component: Index,
});

const HERO_ID = "photo-1600585154340-be6161a56a0c";
// srcset lets the browser pick a small file on mobile: the LCP element is this image.
const HERO = `https://images.unsplash.com/${HERO_ID}?auto=format&fit=crop&w=2000&q=75`;
const HERO_SRCSET = [640, 1024, 1600, 2000]
  .map((w) => `https://images.unsplash.com/${HERO_ID}?auto=format&fit=crop&w=${w}&q=75 ${w}w`)
  .join(", ");

function Index() {
  const { data } = useSuspenseQuery(listingsQuery());
  const navigate = useNavigate();
  const [q, setQ] = useState("");
  const [type, setType] = useState<"tous" | "vente" | "location">("tous");
  const latest = data.slice(0, 6);
  const sales = data.filter((l) => l.transaction === "vente").length;
  const rentals = data.length - sales;

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(realEstateAgentSchema()) }}
      />

      {/* ————— Hero: full-bleed, no card, editorial masthead ————— */}
      <section className="relative">
        <img
          src={HERO}
          srcSet={HERO_SRCSET}
          sizes="100vw"
          alt="Maison contemporaine au coucher du soleil"
          fetchPriority="high"
          decoding="async"
          className="absolute inset-0 h-full w-full object-cover"
        />
        <div className="absolute inset-0 bg-hero-fade" />
        <div className="relative flex min-h-[92vh] flex-col justify-end px-5 pb-12 pt-40 text-primary-foreground sm:px-8 sm:pb-16">
          <div className="mx-auto w-full max-w-7xl">
            <div className="flex items-center gap-3 text-[11px] font-semibold uppercase tracking-[0.28em]">
              <span className="h-px w-10 bg-accent" />
              Abidjan — Treichville
            </div>
            <h1 className="mt-6 max-w-5xl font-display text-[clamp(3rem,9vw,7.5rem)] font-light leading-[0.95] tracking-[-0.02em]">
              Le lieu qui vous
              <br />
              ressemble, <em className="font-normal italic text-accent">simplement.</em>
            </h1>
            <div className="mt-10 grid gap-8 border-t border-primary-foreground/20 pt-8 md:grid-cols-[1fr_auto] md:items-end">
              <p className="max-w-md text-base leading-relaxed text-primary-foreground/80 sm:text-lg">
                Une sélection exigeante de biens à vendre et à louer, et une équipe à vos côtés à
                chaque étape.
              </p>
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  navigate({
                    to: "/annonces",
                    search: q.trim() ? { q: q.trim(), type } : { type },
                  });
                }}
                className="flex w-full max-w-2xl flex-col gap-2 sm:flex-row"
              >
                <div
                  className="flex h-12 border border-primary-foreground/25"
                  role="radiogroup"
                  aria-label="Type de recherche"
                >
                  {(["tous", "vente", "location"] as const).map((t) => (
                    <button
                      key={t}
                      type="button"
                      role="radio"
                      aria-checked={type === t}
                      onClick={() => setType(t)}
                      className="flex flex-1 items-center justify-center px-4 text-xs font-semibold uppercase tracking-widest text-primary-foreground transition-colors aria-checked:bg-accent aria-checked:text-accent-foreground"
                    >
                      {t === "tous" ? "Tout" : t === "vente" ? "Acheter" : "Louer"}
                    </button>
                  ))}
                </div>
                <label className="flex h-12 flex-1 items-center gap-2 border border-primary-foreground/20 bg-background px-4 text-foreground">
                  <Search className="h-4 w-4 shrink-0 text-muted-foreground" />
                  <span className="sr-only">Ville ou type de bien</span>
                  <input
                    value={q}
                    onChange={(e) => setQ(e.target.value)}
                    placeholder="Ville, quartier, type de bien…"
                    className="h-full w-full min-w-0 bg-transparent text-sm text-foreground outline-hidden placeholder:text-muted-foreground"
                  />
                </label>
                <Button
                  type="submit"
                  size="lg"
                  className="h-12 bg-accent px-8 text-xs font-semibold uppercase tracking-widest text-accent-foreground hover:bg-accent/90"
                >
                  Rechercher
                </Button>
              </form>
            </div>
          </div>
        </div>
      </section>

      {/* ————— Stats: ruled editorial strip ————— */}
      {data.length > 0 && (
        <section className="mx-auto max-w-7xl px-5 sm:px-8">
          <dl className="grid grid-cols-3 divide-x divide-border border-b border-border">
            {[
              [data.length, "biens disponibles"],
              [sales, "à vendre"],
              [rentals, "à louer"],
            ].map(([n, l]) => (
              <div key={String(l)} className="px-4 py-8 text-center sm:px-8 sm:py-10">
                <dd className="font-display text-4xl font-light tabular-nums sm:text-6xl">{n}</dd>
                <dt className="mt-2 text-[11px] font-medium uppercase tracking-[0.2em] text-muted-foreground">
                  {l}
                </dt>
              </div>
            ))}
          </dl>
        </section>
      )}

      {/* ————— Latest listings ————— */}
      <section className="mx-auto max-w-7xl px-5 pt-20 sm:px-8 sm:pt-28">
        <div className="flex flex-wrap items-end justify-between gap-4 border-b border-border pb-6">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.28em] text-accent">
              01 — Sélection
            </p>
            <h2 className="mt-3 font-display text-4xl font-light tracking-tight sm:text-6xl">
              Dernières annonces
            </h2>
          </div>
          <Link
            to="/annonces"
            className="group inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-widest"
          >
            Tout voir{" "}
            <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
          </Link>
        </div>
        {latest.length === 0 ? (
          <p className="mt-12 border border-dashed border-border p-14 text-center text-muted-foreground">
            Aucune annonce pour le moment. Revenez bientôt !
          </p>
        ) : (
          <div className="mt-12 grid gap-px border border-border bg-border sm:grid-cols-2 lg:grid-cols-3">
            {latest.map((l) => (
              <ListingCard key={l.id} listing={l} />
            ))}
          </div>
        )}
      </section>

      {/* ————— Reassurance: numbered rows, no icon cards ————— */}
      <section className="mx-auto max-w-7xl px-5 pt-20 sm:px-8 sm:pt-28">
        <p className="text-[11px] font-semibold uppercase tracking-[0.28em] text-accent">
          02 — L'agence
        </p>
        <h2 className="mt-3 max-w-2xl font-display text-4xl font-light tracking-tight sm:text-6xl">
          Exigence, transparence, proximité.
        </h2>
        <ul className="mt-12 border-t border-border">
          {[
            {
              n: "01",
              t: "Biens vérifiés",
              d: "Chaque annonce est visitée et contrôlée par notre équipe avant publication.",
            },
            {
              n: "02",
              t: "Accompagnement sur-mesure",
              d: "Un conseiller dédié, de la première visite jusqu'à la signature.",
            },
            {
              n: "03",
              t: "Vente & location",
              d: "Achat, vente ou location : nous trouvons la solution adaptée à votre projet.",
            },
          ].map(({ n, t, d }) => (
            <li
              key={n}
              className="grid gap-2 border-b border-border py-8 sm:grid-cols-[80px_minmax(0,1fr)_minmax(0,1.2fr)] sm:items-baseline sm:gap-8"
            >
              <span className="font-display text-sm tabular-nums text-accent">{n}</span>
              <h3 className="font-display text-2xl font-medium sm:text-3xl">{t}</h3>
              <p className="text-sm leading-relaxed text-muted-foreground">{d}</p>
            </li>
          ))}
        </ul>
      </section>

      {/* ————— Estimation: numbered ivory block, contrasts with the forest footer ————— */}
      <section className="mx-auto max-w-7xl px-5 pt-20 sm:px-8 sm:pt-28">
        <div className="border-t border-border">
          <p className="pt-8 text-[11px] font-semibold uppercase tracking-[0.28em] text-accent">
            03 — Estimation
          </p>
          <div className="grid gap-8 py-10 sm:py-14 lg:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)] lg:items-end">
            <h2 className="max-w-2xl font-display text-4xl font-light leading-tight tracking-tight sm:text-6xl">
              Vous souhaitez vendre ou louer votre bien&nbsp;?
            </h2>
            <div className="flex flex-col items-start gap-4 sm:items-end lg:items-end">
              <p className="max-w-sm text-sm leading-relaxed text-muted-foreground lg:text-right">
                Estimation gratuite et sans engagement, réponse sous 48h par un conseiller de
                l'agence.
              </p>
              <Button
                asChild
                size="lg"
                className="bg-accent px-8 text-xs font-semibold uppercase tracking-widest text-accent-foreground hover:bg-accent/90"
              >
                <Link to="/contact">Demander une estimation</Link>
              </Button>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
