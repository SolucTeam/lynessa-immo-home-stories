import { Link } from "@tanstack/react-router";
import { formatPrice, type Listing } from "@/lib/listings.queries";

export function ListingCard({
  listing,
  priority = false,
}: {
  listing: Listing;
  priority?: boolean;
}) {
  const img = listing.images[0];
  return (
    <Link
      to="/annonces/$id"
      params={{ id: listing.id }}
      className="group block border-b border-r border-border bg-card transition-colors duration-300 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
    >
      <div className="relative aspect-[4/3] overflow-hidden bg-muted">
        {img ? (
          <img
            src={img}
            alt={listing.title}
            loading={priority ? "eager" : "lazy"}
            decoding="async"
            className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-[1.04]"
          />
        ) : (
          <div className="flex h-full items-center justify-center text-sm text-muted-foreground">
            Photo à venir
          </div>
        )}
        <span className="absolute left-0 top-4 bg-accent px-3 py-1 text-[11px] font-semibold uppercase tracking-widest text-accent-foreground">
          {listing.transaction === "location" ? "À louer" : "À vendre"}
        </span>
        {listing.featured && (
          <span className="absolute left-0 top-12 bg-primary-foreground px-3 py-1 text-[11px] font-semibold uppercase tracking-widest text-primary">
            Coup de cœur
          </span>
        )}
      </div>
      <div className="p-5 sm:p-6">
        <p className="font-display text-xl font-medium tabular-nums tracking-tight sm:text-2xl">
          {formatPrice(listing.price, listing.transaction)}
        </p>
        <h3 className="mt-1 line-clamp-2 font-medium sm:truncate">{listing.title}</h3>
        <p className="mt-1 text-sm text-muted-foreground">
          {listing.city} · {listing.property_type}
        </p>
        <div className="mt-4 flex gap-5 border-t border-border pt-4 text-sm tabular-nums text-muted-foreground">
          <span>{listing.surface} m²</span>
          <span>
            {listing.rooms} pièce{listing.rooms > 1 ? "s" : ""}
          </span>
          <span>{listing.bedrooms} ch.</span>
        </div>
      </div>
    </Link>
  );
}
