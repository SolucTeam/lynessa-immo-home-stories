import { describe, expect, it } from "vitest";

import { extractStoragePath, filterListings, formatPrice, safeEqual } from "@/lib/listings.utils";
import type { Tables } from "@/integrations/supabase/types";

function fakeListing(overrides: Partial<Tables<"listings">>): Tables<"listings"> {
  return {
    id: "00000000-0000-0000-0000-000000000000",
    title: "Maison test",
    transaction: "vente",
    property_type: "Maison",
    price: 0,
    city: "Dakar",
    surface: 100,
    rooms: 4,
    bedrooms: 2,
    description: "",
    featured: false,
    images: [],
    created_at: "2026-01-01T00:00:00.000Z",
    ...overrides,
  } as Tables<"listings">;
}

// formatPrice normalizes Intl's narrow no-break spaces (U+202F, missing glyph in
// Fraunces) to classic no-break spaces (U+00A0).
const NBSP = "\u00a0";
const thousands = (n: number) => new Intl.NumberFormat("fr-FR").format(n).replace(/[\u202f\u2009]/g, NBSP);

describe("formatPrice", () => {
  it("formats a sale price in FCFA with French thousands separators", () => {
    expect(formatPrice(45_000_000, "vente")).toBe(`45${NBSP}000${NBSP}000 FCFA`);
  });

  it("formats a monthly rental price", () => {
    expect(formatPrice(250_000, "location")).toBe(`250${NBSP}000 FCFA /mois`);
  });

  it("handles zero", () => {
    expect(formatPrice(0, "vente")).toBe("0 FCFA");
  });

  it("rounds to whole francs, never shows decimals", () => {
    expect(formatPrice(1_500_000.99, "vente")).toBe(`${thousands(1_500_001)} FCFA`);
  });
});

describe("filterListings", () => {
  const list = [
    fakeListing({
      id: "1",
      title: "Villa Almadies",
      city: "Dakar",
      property_type: "Villa",
      transaction: "vente",
    }),
    fakeListing({
      id: "2",
      title: "Studio centre-ville",
      city: "Thiès",
      property_type: "Studio",
      transaction: "location",
    }),
    fakeListing({
      id: "3",
      title: "Appartement mer",
      city: "Dakar",
      property_type: "Appartement",
      transaction: "location",
    }),
  ];

  it("returns everything without filters", () => {
    expect(filterListings(list, {})).toHaveLength(3);
  });

  it("filters by transaction type", () => {
    expect(filterListings(list, { type: "vente" }).map((l) => l.id)).toEqual(["1"]);
    expect(filterListings(list, { type: "location" })).toHaveLength(2);
    expect(filterListings(list, { type: "tous" })).toHaveLength(3);
  });

  it("matches the query against title, city or property type, case-insensitively", () => {
    expect(filterListings(list, { q: "dakar" })).toHaveLength(2);
    expect(filterListings(list, { q: "VILLA" })).toHaveLength(1);
    expect(filterListings(list, { q: "  studio  " }).map((l) => l.id)).toEqual(["2"]);
  });

  it("combines type and query filters", () => {
    expect(filterListings(list, { q: "dakar", type: "location" }).map((l) => l.id)).toEqual(["3"]);
  });

  it("returns nothing when nothing matches", () => {
    expect(filterListings(list, { q: "inexistant" })).toHaveLength(0);
  });
});

describe("safeEqual", () => {
  it("returns true for identical strings", () => {
    expect(safeEqual("secret-password", "secret-password")).toBe(true);
  });

  it("returns false for different strings of the same length", () => {
    expect(safeEqual("secret-password", "secret-password")).toBe(true);
    expect(safeEqual("secret-passwort", "secret-password")).toBe(false);
  });

  it("returns false for different lengths", () => {
    expect(safeEqual("short", "a-much-longer-string")).toBe(false);
  });

  it("returns true for empty strings", () => {
    expect(safeEqual("", "")).toBe(true);
  });
});

describe("extractStoragePath", () => {
  it("extracts the object path from a signed URL", () => {
    const url =
      "https://ref.supabase.co/storage/v1/object/sign/listing-photos/123-abc.jpg?token=xyz";
    expect(extractStoragePath(url)).toBe("123-abc.jpg");
  });

  it("decodes percent-encoded paths", () => {
    const url = "https://ref.supabase.co/storage/v1/object/sign/listing-photos/a%20b.jpg?token=xyz";
    expect(extractStoragePath(url)).toBe("a b.jpg");
  });

  it("returns null for foreign URLs", () => {
    expect(extractStoragePath("https://example.com/photo.jpg")).toBeNull();
  });
});
