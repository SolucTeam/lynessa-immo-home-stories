import { queryOptions } from "@tanstack/react-query";
import { getAdminStatus, getListing, getListings } from "./listings.functions";
import type { Tables } from "@/integrations/supabase/types";

export type Listing = Tables<"listings">;

export const listingsQuery = () =>
  queryOptions({ queryKey: ["listings"], queryFn: () => getListings() });
export const listingQuery = (id: string) =>
  queryOptions({ queryKey: ["listings", id], queryFn: () => getListing({ data: { id } }) });
export const adminStatusQuery = () =>
  queryOptions({ queryKey: ["admin-status"], queryFn: () => getAdminStatus() });

export { filterListings, formatPrice } from "./listings.utils";
