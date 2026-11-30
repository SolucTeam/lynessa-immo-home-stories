import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { useMemo } from "react";
import { Search, X } from "lucide-react";
import { filterListings, listingsQuery } from "@/lib/listings.queries";
import { ListingCard } from "@/components/site/ListingCard";
import { canonicalLink } from "@/lib/site";

type SearchParams = { q?: string; type?: "tous" | "vente" | "location" };

export const Route = createFileRoute("/annonces/")({
  validateSearch: (s: Record<string, unknown>): SearchParams => {
    const out: SearchParams = {};
    if (typeof s["q"] === "string" && s["q"]) out.q = s["q"];
    const t = s["type"];
    if (t === "vente" || t === "location" || t === "tous") out.type = t;
    return out;
  },
  head: () => ({
    meta: [
      { title: "Annonces immobilières — Lyness Immobilier" },
      {
        name: "description",
        content: "Toutes les maisons et appartements à vendre ou à louer chez Lyness Immobilier.",
      },
      { property: "og:title", content: "Annonces immobilières — Lyness Immobilier" },
      { property: "og:description", content: "Toutes nos annonces à vendre et à louer." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
    links: process.env["SITE_URL"] ? [canonicalLink("/annonces")] : [],
  }),
  loader: ({ context }) => context.queryClient.ensureQueryData(listingsQuery()),
  component: Annonces,
});

function Annonces() {
  const { data } = useSuspenseQuery(listingsQuery());
  const search = Route.useSearch();
  const navigate = useNavigate({ from: "/annonces/" });
  const type = search.type ?? "tous";
  const list = useMemo(
    () => filterListings(data, { q: search.q ?? "", type }),
    [data, search.q, type],
  );

  return (
    <div className="mx-auto max-w-7xl px-5 pt-10 sm:px-8">
      <h1 className="font-display text-5xl font-medium tracking-tight sm:text-6xl">Nos annonces</h1>
      <p className="mt-3 text-muted-foreground">
        {list.length} bien{list.length > 1 ? "s" : ""}{" "}
        {type === "vente"
          ? "à vendre"
          : type === "location"
            ? "à louer"
            : "disponible" + (list.length > 1 ? "s" : "")}
      </p>

      <div className="sticky top-[72px] z-30 mt-8 grid gap-3 rounded-3xl border border-border bg-background/85 p-2 backdrop-blur-xl sm:grid-cols-[auto_minmax(0,1fr)] sm:rounded-full">
        <div
          className="flex rounded-full bg-secondary p-1"
          role="radiogroup"
          aria-label="Filtrer par type"
        >
          {(["tous", "vente", "location"] as const).map((t) => (
            <button
              key={t}
              type="button"
              role="radio"
              aria-checked={type === t}
              onClick={() =>
                navigate({ to: ".", search: (p) => ({ ...p, type: t }), replace: true })
              }
              className="flex-1 rounded-full px-5 py-2 text-sm font-medium transition-colors aria-checked:bg-background aria-checked:shadow-sm"
            >
              {t === "tous" ? "Tout" : t === "vente" ? "À vendre" : "À louer"}
            </button>
          ))}
        </div>
        <label className="flex items-center gap-2 px-4">
          <Search className="h-4 w-4 shrink-0 text-muted-foreground" />
          <span className="sr-only">Rechercher</span>
          <input
            value={search.q ?? ""}
            onChange={(e) => {
              const v = e.target.value;
              navigate({
                to: ".",
                search: (p) => {
                  const n = { ...p };
                  if (v) n.q = v;
                  else delete n.q;
                  return n;
                },
                replace: true,
              });
            }}
            placeholder="Ville, type de bien…"
            className="h-10 w-full min-w-0 bg-transparent text-sm outline-hidden placeholder:text-muted-foreground"
          />
          {search.q && (
            <button
              type="button"
              aria-label="Effacer la recherche"
              onClick={() =>
                navigate({
                  to: ".",
                  search: (p) => {
                    const n = { ...p };
                    delete n.q;
                    return n;
                  },
                  replace: true,
                })
              }
              className="rounded-full p-1 text-muted-foreground hover:bg-secondary"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </label>
      </div>

      {list.length === 0 ? (
        <div className="mt-12 rounded-3xl border border-dashed border-border p-14 text-center">
          <p className="font-display text-2xl">Aucun bien ne correspond</p>
          <p className="mt-2 text-sm text-muted-foreground">
            Essayez une autre ville ou élargissez vos critères.
          </p>
        </div>
      ) : (
        <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {list.map((l, i) => (
            <ListingCard key={l.id} listing={l} priority={i < 3} />
          ))}
        </div>
      )}
    </div>
  );
}
