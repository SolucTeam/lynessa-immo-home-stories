import { Link } from "@tanstack/react-router";
import { BedDouble, MapPin, Ruler } from "lucide-react";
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
      className="group block overflow-hidden rounded-3xl bg-card shadow-soft transition-all duration-500 hover:-translate-y-1 hover:shadow-lift focus-visible:outline-2 focus-visible:outline-ring"
    >
      <div className="relative aspect-[4/3] overflow-hidden bg-muted">
        {img ? (
          <img
            src={img}
            alt={listing.title}
            loading={priority ? "eager" : "lazy"}
            decoding="async"
            className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full items-center justify-center text-sm text-muted-foreground">
            Photo à venir
          </div>
        )}
        <div className="absolute left-4 top-4 flex gap-2">
          <span className="rounded-full bg-background/90 px-3 py-1 text-xs font-semibold backdrop-blur">
            {listing.transaction === "location" ? "À louer" : "À vendre"}
          </span>
          {listing.featured && (
            <span className="rounded-full bg-accent px-3 py-1 text-xs font-semibold text-accent-foreground">
              Coup de cœur
            </span>
          )}
        </div>
      </div>
      <div className="p-5">
        <p className="truncate font-display text-xl font-semibold tracking-tight sm:text-2xl">
          {formatPrice(listing.price, listing.transaction)}
        </p>
        <h3 className="mt-1 truncate font-medium">{listing.title}</h3>
        <p className="mt-1 flex items-center gap-1.5 text-sm text-muted-foreground">
          <MapPin className="h-3.5 w-3.5 shrink-0" /> {listing.city} · {listing.property_type}
        </p>
        <div className="mt-4 flex gap-4 border-t border-border pt-4 text-sm text-muted-foreground">
          <span className="flex items-center gap-1.5">
            <Ruler className="h-4 w-4" />
            {listing.surface} m²
          </span>
          <span>
            {listing.rooms} pièce{listing.rooms > 1 ? "s" : ""}
          </span>
          <span className="flex items-center gap-1.5">
            <BedDouble className="h-4 w-4" />
            {listing.bedrooms}
          </span>
        </div>
      </div>
    </Link>
  );
}
