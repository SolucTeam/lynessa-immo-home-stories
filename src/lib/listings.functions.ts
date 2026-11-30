import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import {
  clearAttempts,
  clientIp,
  getAdminSession,
  isAdmin,
  isRateLimited,
  publicClient,
  rateLimitMinutesLeft,
  recordFailedAttempt,
  requireAdmin,
} from "./listings.server";
import { extractStoragePath, safeEqual } from "./listings.utils";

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
    const { data: row, error } = await publicClient()
      .from("listings")
      .select("*")
      .eq("id", data.id)
      .maybeSingle();
    if (error) throw new Error("Impossible de charger l'annonce");
    return row;
  });

export const getAdminStatus = createServerFn({ method: "GET" }).handler(async () => ({
  admin: await isAdmin(),
}));

export const adminLogin = createServerFn({ method: "POST" })
  .inputValidator((d) => z.object({ password: z.string().min(1).max(200) }).parse(d))
  .handler(async ({ data }) => {
    const expected = process.env["ADMIN_PASSWORD"] ?? "";
    const ip = clientIp();
    if (isRateLimited(ip)) {
      const minutes = rateLimitMinutesLeft(ip);
      await new Promise((r) => setTimeout(r, 600));
      return { ok: false as const, reason: "rate" as const, minutes };
    }
    if (!expected || !safeEqual(data.password, expected)) {
      recordFailedAttempt(ip);
      // Constant-ish delay per failure: slows online guessing regardless of instance.
      await new Promise((r) => setTimeout(r, 600));
      return { ok: false as const, reason: "invalid" as const };
    }
    clearAttempts(ip);
    const s = await getAdminSession();
    await s.update({ admin: true });
    return { ok: true as const, reason: null };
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

function parsePhotos(d: FormData) {
  const photos = d.getAll("photos").filter((f): f is File => f instanceof File && f.size > 0);
  if (photos.length > 10) throw new Error("10 photos maximum");
  for (const p of photos) {
    if (!p.type.startsWith("image/")) throw new Error("Seules les images sont acceptées");
    if (p.size > 10 * 1024 * 1024) throw new Error("Photo trop lourde (10 Mo max)");
  }
  return photos;
}

async function uploadPhotos(photos: File[]) {
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  const urls: string[] = [];
  for (const photo of photos) {
    const ext =
      photo.name
        .split(".")
        .pop()
        ?.toLowerCase()
        .replace(/[^a-z0-9]/g, "") || "jpg";
    const path = `${Date.now()}-${crypto.randomUUID()}.${ext}`;
    const up = await supabaseAdmin.storage
      .from("listing-photos")
      .upload(path, await photo.arrayBuffer(), { contentType: photo.type });
    if (up.error) {
      console.error(up.error);
      throw new Error("Échec de l'envoi d'une photo");
    }
    const signed = await supabaseAdmin.storage
      .from("listing-photos")
      .createSignedUrl(path, 60 * 60 * 24 * 365 * 10);
    if (signed.data?.signedUrl) urls.push(signed.data.signedUrl);
  }
  return urls;
}

async function deleteStoredPhotos(urls: string[]) {
  if (urls.length === 0) return;
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  const paths = urls.map(extractStoragePath).filter((p): p is string => p !== null);
  if (paths.length === 0) return;
  const { error } = await supabaseAdmin.storage.from("listing-photos").remove(paths);
  if (error) console.error("Nettoyage des photos impossible :", error);
}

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
    const images = await uploadPhotos(data.photos);
    const { data: row, error } = await supabaseAdmin
      .from("listings")
      .insert({ ...data.fields, images })
      .select("id")
      .single();
    if (error) {
      console.error(error);
      await deleteStoredPhotos(images);
      throw new Error("Impossible d'enregistrer l'annonce");
    }
    return { id: row.id };
  });

export const updateListing = createServerFn({ method: "POST" })
  .inputValidator((d) => {
    if (!(d instanceof FormData)) throw new Error("Formulaire invalide");
    const id = z.string().uuid().parse(d.get("id"));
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
    const photos = parsePhotos(d);
    let keepImages: string[] = [];
    try {
      const raw = JSON.parse(String(d.get("keep_images") ?? "[]"));
      keepImages = z.array(z.string().url()).max(10).parse(raw);
    } catch {
      throw new Error("Liste de photos invalide");
    }
    return { id, fields, photos, keepImages };
  })
  .handler(async ({ data }) => {
    await requireAdmin();
    const uploaded = await uploadPhotos(data.photos);
    const images = [...data.keepImages, ...uploaded];
    if (images.length > 10) {
      await deleteStoredPhotos(uploaded);
      throw new Error("10 photos maximum au total");
    }
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data: current, error: fetchError } = await supabaseAdmin
      .from("listings")
      .select("images")
      .eq("id", data.id)
      .single();
    if (fetchError) {
      console.error(fetchError);
      await deleteStoredPhotos(uploaded);
      throw new Error("Annonce introuvable");
    }
    const { error } = await supabaseAdmin
      .from("listings")
      .update({ ...data.fields, images })
      .eq("id", data.id);
    if (error) {
      console.error(error);
      await deleteStoredPhotos(uploaded);
      throw new Error("Impossible d'enregistrer les modifications");
    }
    // Remove photos that were dropped from the listing during the edit.
    const removed = (current?.images ?? []).filter((u) => !data.keepImages.includes(u));
    await deleteStoredPhotos(removed);
    return { ok: true };
  });

export const deleteListing = createServerFn({ method: "POST" })
  .inputValidator((d) => z.object({ id: z.string().uuid() }).parse(d))
  .handler(async ({ data }) => {
    await requireAdmin();
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data: row } = await supabaseAdmin
      .from("listings")
      .select("images")
      .eq("id", data.id)
      .single();
    const { error } = await supabaseAdmin.from("listings").delete().eq("id", data.id);
    if (error) throw new Error("Suppression impossible");
    await deleteStoredPhotos(row?.images ?? []);
    return { ok: true };
  });
