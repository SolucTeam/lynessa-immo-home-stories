// JSON-LD structured data (schema.org) for rich Google results and AI discovery.

import type { Tables } from "@/integrations/supabase/types";

type Listing = Tables<"listings">;
import { absoluteUrl, siteOrigin } from "./site";

export function realEstateAgentSchema(requestOrigin?: string) {
  return {
    "@context": "https://schema.org",
    "@type": "RealEstateAgent",
    name: "Lyness Immobilier",
    description:
      "Agence immobilière à Abidjan : maisons et appartements à vendre ou à louer, estimation gratuite.",
    url: absoluteUrl("/", requestOrigin) || undefined,
    telephone: ["+225 07 13 80 85 04", "+225 05 07 14 76 80"],
    email: "sylla.sara@yahoo.fr",
    address: {
      "@type": "PostalAddress",
      streetAddress: "Avenue 21, Rue 24",
      addressLocality: "Treichville, Abidjan",
      addressCountry: "CI",
    },
    areaServed: "Abidjan",
    openingHours: "Mo-Sa 09:00-19:00",
  };
}

export function listingSchema(listing: Listing, requestOrigin?: string) {
  return {
    "@context": "https://schema.org",
    "@type": "RealEstateListing",
    name: listing.title,
    description: listing.description || undefined,
    url: absoluteUrl(`/annonces/${listing.id}`, requestOrigin) || undefined,
    image: listing.images.length > 0 ? listing.images : undefined,
    address: {
      "@type": "PostalAddress",
      addressLocality: listing.city,
      addressCountry: "CI",
    },
    floorSize: { "@type": "QuantitativeValue", value: listing.surface, unitCode: "MTK" },
    numberOfRooms: listing.rooms,
    numberOfBedrooms: listing.bedrooms,
    offers: {
      "@type": "Offer",
      price: listing.price,
      priceCurrency: "XOF",
      ...(listing.transaction === "location"
        ? { priceSpecification: { "@type": "UnitPriceSpecification", unitText: "MONTH" } }
        : {}),
      availability: "https://schema.org/InStock",
    },
  };
}

export function jsonLd(data: object) {
  // Escape "<" so a listing field containing "</script>" cannot break out of
  // the JSON-LD script tag (stored XSS via admin-entered content).
  return { __html: JSON.stringify(data).replace(/</g, "\\u003c") };
}
