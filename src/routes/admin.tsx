import { createFileRoute, Link } from "@tanstack/react-router";
import { useMutation, useQueryClient, useSuspenseQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { toast } from "sonner";
import { ImagePlus, Loader2, LogOut, Pencil, Plus, Trash2, X } from "lucide-react";
import { adminStatusQuery, formatPrice, listingsQuery, type Listing } from "@/lib/listings.queries";
import {
  adminLogin,
  adminLogout,
  createListing,
  deleteListing,
  updateListing,
} from "@/lib/listings.functions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet";

export const Route = createFileRoute("/admin")({
  head: () => ({
    meta: [
      { title: "Espace agence — Lyness Immobilier" },
      { name: "description", content: "Console de gestion des annonces Lyness Immobilier." },
      { name: "robots", content: "noindex" },
      { property: "og:title", content: "Espace agence — Lyness Immobilier" },
      { property: "og:description", content: "Console de gestion des annonces." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  loader: async ({ context }) => {
    await Promise.all([
      context.queryClient.ensureQueryData(adminStatusQuery()),
      context.queryClient.ensureQueryData(listingsQuery()),
    ]);
  },
  component: AdminPage,
});

function AdminPage() {
  const { data } = useSuspenseQuery(adminStatusQuery());
  return data.admin ? <Console /> : <LoginForm />;
}

function LoginForm() {
  const qc = useQueryClient();
  const login = useServerFn(adminLogin);
  const [password, setPassword] = useState("");
  const m = useMutation({
    mutationFn: (p: string) => login({ data: { password: p } }),
    onSuccess: (r) => {
      if (r.ok) qc.invalidateQueries({ queryKey: ["admin-status"] });
      else toast.error("Mot de passe incorrect");
    },
    onError: () => toast.error("Connexion impossible, réessayez"),
  });
  return (
    <div className="mx-auto flex max-w-md flex-col px-5 py-20">
      <div className="rounded-[2rem] bg-card p-8 shadow-soft">
        <h1 className="font-display text-3xl font-medium">Espace agence</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Entrez le mot de passe administrateur pour gérer les annonces.
        </p>
        <form
          className="mt-6 space-y-4"
          onSubmit={(e) => {
            e.preventDefault();
            m.mutate(password);
          }}
        >
          <div className="space-y-2">
            <Label htmlFor="pwd">Mot de passe</Label>
            <Input
              id="pwd"
              type="password"
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>
          <Button type="submit" className="w-full rounded-full" size="lg" disabled={m.isPending}>
            {m.isPending && <Loader2 className="h-4 w-4 animate-spin" />} Se connecter
          </Button>
        </form>
      </div>
    </div>
  );
}

function Console() {
  const qc = useQueryClient();
  const { data: listings } = useSuspenseQuery(listingsQuery());
  const logout = useServerFn(adminLogout);
  const del = useServerFn(deleteListing);
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<Listing | null>(null);

  const logoutM = useMutation({
    mutationFn: () => logout(),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["admin-status"] }),
  });
  const delM = useMutation({
    mutationFn: (id: string) => del({ data: { id } }),
    onSuccess: () => {
      toast.success("Annonce supprimée");
      qc.invalidateQueries({ queryKey: ["listings"] });
    },
    onError: () => toast.error("Suppression impossible"),
  });

  const openCreate = () => {
    setEditing(null);
    setFormOpen(true);
  };
  const openEdit = (l: Listing) => {
    setEditing(l);
    setFormOpen(true);
  };

  return (
    <div className="mx-auto max-w-6xl px-5 pt-8 sm:px-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-sm font-semibold uppercase tracking-[0.18em] text-accent">
            Console admin
          </p>
          <h1 className="mt-1 font-display text-4xl font-medium">Vos annonces</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            {listings.length} annonce{listings.length > 1 ? "s" : ""} en ligne
          </p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" className="rounded-full" onClick={() => logoutM.mutate()}>
            <LogOut className="h-4 w-4" /> Déconnexion
          </Button>
          <Button
            className="rounded-full bg-accent text-accent-foreground hover:bg-accent/90"
            onClick={openCreate}
          >
            <Plus className="h-4 w-4" /> Nouvelle annonce
          </Button>
        </div>
      </div>

      <div className="mt-8 overflow-hidden rounded-3xl border border-border bg-card">
        {listings.length === 0 ? (
          <p className="p-12 text-center text-muted-foreground">
            Aucune annonce. Ajoutez la première !
          </p>
        ) : (
          <ul className="divide-y divide-border">
            {listings.map((l) => (
              <li
                key={l.id}
                className="grid grid-cols-[64px_minmax(0,1fr)_auto] items-center gap-4 p-4"
              >
                <div className="h-16 w-16 overflow-hidden rounded-xl bg-muted">
                  {l.images[0] && (
                    <img
                      src={l.images[0]}
                      alt=""
                      loading="lazy"
                      className="h-full w-full object-cover"
                    />
                  )}
                </div>
                <div className="min-w-0">
                  <Link
                    to="/annonces/$id"
                    params={{ id: l.id }}
                    className="block truncate font-medium hover:underline"
                  >
                    {l.title}
                  </Link>
                  <p className="truncate text-sm text-muted-foreground">
                    {l.city} · {l.transaction === "location" ? "Location" : "Vente"} ·{" "}
                    {formatPrice(l.price, l.transaction)}
                    {l.featured ? " · Coup de cœur" : ""}
                  </p>
                </div>
                <div className="flex items-center gap-1">
                  <Button
                    variant="ghost"
                    size="icon"
                    aria-label={`Modifier ${l.title}`}
                    className="text-muted-foreground hover:bg-secondary hover:text-foreground"
                    onClick={() => openEdit(l)}
                  >
                    <Pencil className="h-4 w-4" />
                  </Button>
                  <AlertDialog>
                    <AlertDialogTrigger asChild>
                      <Button
                        variant="ghost"
                        size="icon"
                        aria-label={`Supprimer ${l.title}`}
                        className="text-destructive hover:bg-destructive/10 hover:text-destructive"
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </AlertDialogTrigger>
                    <AlertDialogContent>
                      <AlertDialogHeader>
                        <AlertDialogTitle>Supprimer cette annonce ?</AlertDialogTitle>
                        <AlertDialogDescription>
                          « {l.title} » sera retirée du site, avec ses photos. Cette action est
                          définitive.
                        </AlertDialogDescription>
                      </AlertDialogHeader>
                      <AlertDialogFooter>
                        <AlertDialogCancel>Annuler</AlertDialogCancel>
                        <AlertDialogAction
                          onClick={() => delM.mutate(l.id)}
                          className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                        >
                          Supprimer
                        </AlertDialogAction>
                      </AlertDialogFooter>
                    </AlertDialogContent>
                  </AlertDialog>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>

      <Sheet open={formOpen} onOpenChange={setFormOpen}>
        <SheetContent className="w-full overflow-y-auto sm:max-w-xl">
          <SheetHeader>
            <SheetTitle className="font-display text-2xl">
              {editing ? "Modifier l'annonce" : "Nouvelle annonce"}
            </SheetTitle>
          </SheetHeader>
          <ListingForm
            key={editing?.id ?? "new"}
            listing={editing}
            onDone={() => setFormOpen(false)}
          />
        </SheetContent>
      </Sheet>
    </div>
  );
}

function ListingForm({ listing, onDone }: { listing: Listing | null; onDone: () => void }) {
  const qc = useQueryClient();
  const create = useServerFn(createListing);
  const update = useServerFn(updateListing);
  const fileRef = useRef<HTMLInputElement>(null);
  const [previews, setPreviews] = useState<string[]>([]);
  const [existingImages, setExistingImages] = useState<string[]>(listing?.images ?? []);
  const [featured, setFeatured] = useState(listing?.featured ?? false);

  // Revoke blob URLs on change and on unmount to avoid leaking memory.
  useEffect(() => {
    return () => {
      for (const p of previews) URL.revokeObjectURL(p);
    };
  }, [previews]);

  const m = useMutation({
    mutationFn: async (fd: FormData) => {
      fd.set("keep_images", JSON.stringify(existingImages));
      fd.set("featured", featured ? "on" : "");
      return listing ? update({ data: fd }) : create({ data: fd });
    },
    onSuccess: () => {
      toast.success(listing ? "Annonce mise à jour" : "Annonce publiée");
      qc.invalidateQueries({ queryKey: ["listings"] });
      onDone();
    },
    onError: (e) =>
      toast.error(
        e instanceof Error && e.message.length < 120
          ? e.message
          : "Vérifiez les champs du formulaire",
      ),
  });

  const onFilesChange = (files: FileList | null) => {
    for (const p of previews) URL.revokeObjectURL(p);
    setPreviews(
      Array.from(files ?? [])
        .slice(0, 10)
        .map((f) => URL.createObjectURL(f)),
    );
  };

  return (
    <form
      className="mt-6 space-y-5 px-4 pb-8"
      onSubmit={(e) => {
        e.preventDefault();
        m.mutate(new FormData(e.currentTarget));
      }}
    >
      {listing && <input type="hidden" name="id" value={listing.id} />}
      <Field label="Titre" htmlFor="title">
        <Input
          id="title"
          name="title"
          required
          minLength={3}
          defaultValue={listing?.title}
          placeholder="Ex. Maison familiale avec jardin"
        />
      </Field>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Type d'annonce" htmlFor="transaction">
          <select
            id="transaction"
            name="transaction"
            defaultValue={listing?.transaction ?? "vente"}
            className="h-10 w-full rounded-md border border-input bg-background px-3 text-sm"
          >
            <option value="vente">À vendre</option>
            <option value="location">À louer</option>
          </select>
        </Field>
        <Field label="Type de bien" htmlFor="property_type">
          <select
            id="property_type"
            name="property_type"
            defaultValue={listing?.property_type ?? "Appartement"}
            className="h-10 w-full rounded-md border border-input bg-background px-3 text-sm"
          >
            {[
              "Appartement",
              "Maison",
              "Villa",
              "Studio",
              "Loft",
              "Terrain",
              "Local commercial",
            ].map((t) => (
              <option key={t}>{t}</option>
            ))}
          </select>
        </Field>
        <Field label="Prix (FCFA) — mensuel si location" htmlFor="price">
          <Input
            id="price"
            name="price"
            type="number"
            min={0}
            required
            defaultValue={listing?.price}
          />
        </Field>
        <Field label="Ville" htmlFor="city">
          <Input id="city" name="city" required defaultValue={listing?.city} />
        </Field>
        <Field label="Surface (m²)" htmlFor="surface">
          <Input
            id="surface"
            name="surface"
            type="number"
            min={0}
            required
            defaultValue={listing?.surface}
          />
        </Field>
        <Field label="Pièces" htmlFor="rooms">
          <Input
            id="rooms"
            name="rooms"
            type="number"
            min={0}
            defaultValue={listing?.rooms ?? 1}
            required
          />
        </Field>
        <Field label="Chambres" htmlFor="bedrooms">
          <Input
            id="bedrooms"
            name="bedrooms"
            type="number"
            min={0}
            defaultValue={listing?.bedrooms ?? 0}
            required
          />
        </Field>
      </div>
      <Field label="Description" htmlFor="description">
        <Textarea
          id="description"
          name="description"
          rows={5}
          defaultValue={listing?.description}
        />
      </Field>

      {existingImages.length > 0 && (
        <div className="space-y-2">
          <Label>Photos actuelles</Label>
          <div className="grid grid-cols-4 gap-2">
            {existingImages.map((src) => (
              <div
                key={src}
                className="group relative aspect-square overflow-hidden rounded-xl bg-muted"
              >
                <img src={src} alt="" className="h-full w-full object-cover" />
                <button
                  type="button"
                  aria-label="Retirer cette photo"
                  onClick={() => setExistingImages((prev) => prev.filter((u) => u !== src))}
                  className="absolute right-1 top-1 rounded-full bg-background/90 p-1 text-foreground opacity-0 transition-opacity group-hover:opacity-100 focus-visible:opacity-100"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="space-y-2">
        <Label>
          Photos{" "}
          {existingImages.length > 0
            ? `à ajouter (${10 - existingImages.length} restantes max)`
            : "(10 max)"}
        </Label>
        <button
          type="button"
          onClick={() => fileRef.current?.click()}
          className="flex w-full flex-col items-center justify-center gap-2 rounded-2xl border-2 border-dashed border-border p-6 text-sm text-muted-foreground transition hover:border-accent hover:text-foreground"
        >
          <ImagePlus className="h-6 w-6" /> Cliquez pour ajouter des photos
        </button>
        <input
          ref={fileRef}
          type="file"
          name="photos"
          accept="image/*"
          multiple
          className="sr-only"
          aria-label="Photos"
          onChange={(e) => onFilesChange(e.target.files)}
        />
        {previews.length > 0 && (
          <div className="grid grid-cols-4 gap-2">
            {previews.map((p) => (
              <img key={p} src={p} alt="" className="aspect-square rounded-xl object-cover" />
            ))}
          </div>
        )}
      </div>

      <div className="flex items-center justify-between rounded-2xl bg-secondary p-4">
        <Label htmlFor="featured" className="text-sm font-medium">
          Mettre en avant (coup de cœur)
        </Label>
        <Switch id="featured" name="featured" checked={featured} onCheckedChange={setFeatured} />
      </div>

      <Button type="submit" size="lg" className="w-full rounded-full" disabled={m.isPending}>
        {m.isPending && <Loader2 className="h-4 w-4 animate-spin" />}
        {listing ? "Enregistrer les modifications" : "Publier l'annonce"}
      </Button>
    </form>
  );
}

function Field({
  label,
  htmlFor,
  children,
}: {
  label: string;
  htmlFor: string;
  children: ReactNode;
}) {
  return (
    <div className="space-y-2">
      <Label htmlFor={htmlFor}>{label}</Label>
      {children}
    </div>
  );
}
