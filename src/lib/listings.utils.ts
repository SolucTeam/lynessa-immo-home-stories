import type { Tables } from "@/integrations/supabase/types";

type Listing = Tables<"listings">;

export function formatPrice(price: number, transaction: string) {
  // Intl insère une espace fine insécable (U+202F) que Fraunces ne rend pas :
  // on normalise vers l'espace insécable classique (U+00A0), présent dans la police.
  const s = new Intl.NumberFormat("fr-FR", { maximumFractionDigits: 0 })
    .format(price)
    .replace(/[\u202F\u2009]/g, "\u00A0");
  return transaction === "location" ? `${s} FCFA /mois` : `${s} FCFA`;
}

export function filterListings(list: Listing[], opts: { q?: string; type?: string }) {
  const q = (opts.q ?? "").trim().toLowerCase();
  return list.filter((l) => {
    if (opts.type && opts.type !== "tous" && l.transaction !== opts.type) return false;
    if (!q) return true;
    return [l.title, l.city, l.property_type].some((v) => (v ?? "").toLowerCase().includes(q));
  });
}

export function safeEqual(a: string, b: string) {
  if (a.length !== b.length) return false;
  let r = 0;
  for (let i = 0; i < a.length; i++) r |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return r === 0;
}

// Signed URLs look like …/storage/v1/object/sign/listing-photos/<path>?token=…
export function extractStoragePath(url: string) {
  const marker = "/listing-photos/";
  const i = url.indexOf(marker);
  if (i === -1) return null;
  const rest = url.slice(i + marker.length).split("?")[0] ?? "";
  try {
    return decodeURIComponent(rest);
  } catch {
    return null;
  }
}
