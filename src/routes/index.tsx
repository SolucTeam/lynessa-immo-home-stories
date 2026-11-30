import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { useState } from "react";
import { ArrowRight, Handshake, KeyRound, Search, ShieldCheck } from "lucide-react";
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
      <section className="px-3 sm:px-5">
        <div className="relative mx-auto -mt-2 max-w-[1400px] overflow-hidden rounded-[2rem]">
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
          <div className="relative flex min-h-[640px] flex-col justify-end px-6 pb-10 pt-32 text-primary-foreground sm:px-12 sm:pb-14">
            <p className="mb-4 inline-flex w-fit items-center gap-2 rounded-full bg-primary-foreground/15 px-4 py-1.5 text-xs font-semibold uppercase tracking-[0.18em] backdrop-blur">
              Agence immobilière
            </p>
            <h1 className="max-w-3xl font-display text-5xl font-medium leading-[1.02] tracking-tight sm:text-7xl">
              Le lieu qui vous ressemble, <em className="text-accent">simplement.</em>
            </h1>
            <p className="mt-5 max-w-xl text-base text-primary-foreground/80 sm:text-lg">
              Une sélection exigeante de biens à vendre et à louer, et une équipe à vos côtés à
              chaque étape.
            </p>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                navigate({ to: "/annonces", search: q.trim() ? { q: q.trim(), type } : { type } });
              }}
              className="mt-8 grid w-full max-w-3xl gap-2 rounded-3xl bg-background p-2 text-foreground shadow-lift sm:grid-cols-[auto_minmax(0,1fr)_auto] sm:rounded-full"
            >
              <div
                className="flex rounded-full bg-secondary p-1"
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
                    className="flex-1 rounded-full px-4 py-2 text-sm font-medium capitalize transition-colors aria-checked:bg-background aria-checked:shadow-sm"
                  >
                    {t === "tous" ? "Tout" : t === "vente" ? "Acheter" : "Louer"}
                  </button>
                ))}
              </div>
              <label className="flex items-center gap-2 px-4">
                <Search className="h-4 w-4 shrink-0 text-muted-foreground" />
                <span className="sr-only">Ville ou type de bien</span>
                <input
                  value={q}
                  onChange={(e) => setQ(e.target.value)}
                  placeholder="Ville, quartier, type de bien…"
                  className="h-11 w-full min-w-0 bg-transparent text-sm outline-hidden placeholder:text-muted-foreground"
                />
              </label>
              <Button
                type="submit"
                size="lg"
                className="h-12 rounded-full bg-accent px-7 text-accent-foreground hover:bg-accent/90"
              >
                Rechercher
              </Button>
            </form>
          </div>
        </div>
      </section>

      {data.length > 0 && (
        <section className="mx-auto max-w-7xl px-5 pt-12 sm:px-8">
          <div className="flex flex-col items-center justify-center gap-2 rounded-3xl border border-border bg-card px-6 py-6 sm:flex-row sm:gap-0 sm:divide-x sm:divide-border">
            {[
              [data.length, "biens disponibles"],
              [sales, "à vendre"],
              [rentals, "à louer"],
            ].map(([n, l]) => (
              <div key={String(l)} className="px-8 text-center sm:flex-1">
                <p className="font-display text-3xl font-semibold sm:text-4xl">{n}</p>
                <p className="mt-0.5 text-xs text-muted-foreground sm:text-sm">{l}</p>
              </div>
            ))}
          </div>
        </section>
      )}

      <section className="mx-auto max-w-7xl px-5 pt-20 sm:px-8">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-sm font-semibold uppercase tracking-[0.18em] text-accent">
              Nos biens
            </p>
            <h2 className="mt-2 font-display text-4xl font-medium tracking-tight sm:text-5xl">
              Dernières annonces
            </h2>
          </div>
          <Link
            to="/annonces"
            className="group inline-flex items-center gap-2 text-sm font-semibold"
          >
            Voir tout{" "}
            <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
          </Link>
        </div>
        {latest.length === 0 ? (
          <p className="mt-10 rounded-3xl border border-dashed border-border p-12 text-center text-muted-foreground">
            Aucune annonce pour le moment. Revenez bientôt !
          </p>
        ) : (
          <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {latest.map((l) => (
              <ListingCard key={l.id} listing={l} />
            ))}
          </div>
        )}
      </section>

      <section className="mx-auto max-w-7xl px-5 pt-24 sm:px-8">
        <div className="grid gap-6 md:grid-cols-3">
          {[
            {
              icon: ShieldCheck,
              t: "Biens vérifiés",
              d: "Chaque annonce est visitée et contrôlée par notre équipe avant publication.",
            },
            {
              icon: Handshake,
              t: "Accompagnement sur-mesure",
              d: "Un conseiller dédié, de la première visite jusqu'à la signature.",
            },
            {
              icon: KeyRound,
              t: "Vente & location",
              d: "Achat, vente ou location : nous trouvons la solution adaptée à votre projet.",
            },
          ].map(({ icon: Icon, t, d }) => (
            <div
              key={t}
              className="rounded-3xl bg-secondary p-8 transition-shadow duration-300 hover:shadow-soft"
            >
              <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-primary text-primary-foreground">
                <Icon className="h-5 w-5" />
              </span>
              <h3 className="mt-6 font-display text-2xl font-medium">{t}</h3>
              <p className="mt-2 text-sm text-muted-foreground">{d}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-5 pt-24 sm:px-8">
        <div className="flex flex-col items-start justify-between gap-6 rounded-[2rem] bg-accent p-10 text-accent-foreground sm:flex-row sm:items-center sm:p-14">
          <div>
            <h2 className="font-display text-3xl font-medium sm:text-4xl">
              Vous souhaitez vendre ou louer votre bien ?
            </h2>
            <p className="mt-2 text-accent-foreground/85">
              Estimation gratuite et sans engagement sous 48h.
            </p>
          </div>
          <Button
            asChild
            size="lg"
            className="rounded-full bg-primary text-primary-foreground hover:bg-primary/90"
          >
            <Link to="/contact">Nous contacter</Link>
          </Button>
        </div>
      </section>
    </>
  );
}
