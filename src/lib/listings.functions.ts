import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { getAdminSession, isAdmin, publicClient, requireAdmin, safeEqual } from "./listings.server";

export const getListings = createServerFn({ method: "GET" }).handler(async () => {
  const { data, error } = await publicClient()
    .from("listings")
    .select("*")
    .order("featured", { ascending: false })
    .order("created_at", { ascending: false });
  if (error) {
    console.error(error);
    throw new Error("Impossible de charger les annonces");
  }
  return data;
});

export const getListing = createServerFn({ method: "GET" })
  .inputValidator((d) => z.object({ id: z.string().uuid() }).parse(d))
  .handler(async ({ data }) => {
    const { data: row, error } = await publicClient().from("listings").select("*").eq("id", data.id).maybeSingle();
    if (error) throw new Error("Impossible de charger l'annonce");
    return row;
  });

export const getAdminStatus = createServerFn({ method: "GET" }).handler(async () => ({ admin: await isAdmin() }));

export const adminLogin = createServerFn({ method: "POST" })
  .inputValidator((d) => z.object({ password: z.string().min(1).max(200) }).parse(d))
  .handler(async ({ data }) => {
    const expected = process.env["ADMIN_PASSWORD"] ?? "";
    if (!expected || !safeEqual(data.password, expected)) return { ok: false };
    const s = await getAdminSession();
    await s.update({ admin: true });
    return { ok: true };
  });

export const adminLogout = createServerFn({ method: "POST" }).handler(async () => {
  const s = await getAdminSession();
  await s.clear();
  return { ok: true };
});

const listingSchema = z.object({
  title: z.string().trim().min(3).max(140),
  transaction: z.enum(["vente", "location"]),
  property_type: z.string().trim().min(2).max(40),
  price: z.coerce.number().int().min(0).max(1_000_000_000),
  city: z.string().trim().min(2).max(80),
  surface: z.coerce.number().int().min(0).max(100000),
  rooms: z.coerce.number().int().min(0).max(100),
  bedrooms: z.coerce.number().int().min(0).max(100),
  description: z.string().trim().max(5000),
  featured: z.boolean(),
});

export const createListing = createServerFn({ method: "POST" })
  .inputValidator((d) => {
    if (!(d instanceof FormData)) throw new Error("Formulaire invalide");
    const fields = listingSchema.parse({
      title: d.get("title"),
      transaction: d.get("transaction"),
      property_type: d.get("property_type"),
      price: d.get("price"),
      city: d.get("city"),
      surface: d.get("surface"),
      rooms: d.get("rooms"),
      bedrooms: d.get("bedrooms"),
      description: d.get("description") ?? "",
      featured: d.get("featured") === "on",
    });
    const photos = d.getAll("photos").filter((f): f is File => f instanceof File && f.size > 0);
    if (photos.length > 10) throw new Error("10 photos maximum");
    for (const p of photos) {
      if (!p.type.startsWith("image/")) throw new Error("Seules les images sont acceptées");
      if (p.size > 10 * 1024 * 1024) throw new Error("Photo trop lourde (10 Mo max)");
    }
    return { fields, photos };
  })
  .handler(async ({ data }) => {
    await requireAdmin();
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const images: string[] = [];
    for (const photo of data.photos) {
      const ext = photo.name.split(".").pop()?.toLowerCase().replace(/[^a-z0-9]/g, "") || "jpg";
      const path = `${Date.now()}-${crypto.randomUUID()}.${ext}`;
      const up = await supabaseAdmin.storage
        .from("listing-photos")
        .upload(path, await photo.arrayBuffer(), { contentType: photo.type });
      if (up.error) {
        console.error(up.error);
        throw new Error("Échec de l'envoi d'une photo");
      }
      const signed = await supabaseAdmin.storage.from("listing-photos").createSignedUrl(path, 60 * 60 * 24 * 365 * 10);
      if (signed.data?.signedUrl) images.push(signed.data.signedUrl);
    }
    const { data: row, error } = await supabaseAdmin
      .from("listings")
      .insert({ ...data.fields, images })
      .select("id")
      .single();
    if (error) {
      console.error(error);
      throw new Error("Impossible d'enregistrer l'annonce");
    }
    return { id: row.id };
  });

export const deleteListing = createServerFn({ method: "POST" })
  .inputValidator((d) => z.object({ id: z.string().uuid() }).parse(d))
  .handler(async ({ data }) => {
    await requireAdmin();
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { error } = await supabaseAdmin.from("listings").delete().eq("id", data.id);
    if (error) throw new Error("Suppression impossible");
    return { ok: true };
  });
