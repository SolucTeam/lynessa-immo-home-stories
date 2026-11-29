import { queryOptions } from "@tanstack/react-query";
import { getAdminStatus, getListing, getListings } from "./listings.functions";
import type { Tables } from "@/integrations/supabase/types";

export type Listing = Tables<"listings">;

export const listingsQuery = () => queryOptions({ queryKey: ["listings"], queryFn: () => getListings() });
export const listingQuery = (id: string) =>
  queryOptions({ queryKey: ["listings", id], queryFn: () => getListing({ data: { id } }) });
export const adminStatusQuery = () => queryOptions({ queryKey: ["admin-status"], queryFn: () => getAdminStatus() });

export function formatPrice(price: number, transaction: string) {
  const s = new Intl.NumberFormat("fr-FR", { style: "currency", currency: "EUR", maximumFractionDigits: 0 }).format(price);
  return transaction === "location" ? `${s} /mois` : s;
}

export function filterListings(list: Listing[], opts: { q?: string; type?: string }) {
  const q = (opts.q ?? "").trim().toLowerCase();
  return list.filter((l) => {
    if (opts.type && opts.type !== "tous" && l.transaction !== opts.type) return false;
    if (!q) return true;
    return [l.title, l.city, l.property_type].some((v) => v.toLowerCase().includes(q));
  });
}
