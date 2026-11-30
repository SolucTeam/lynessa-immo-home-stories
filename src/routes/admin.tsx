import { createFileRoute, Link } from "@tanstack/react-router";
import { useMutation, useQueryClient, useSuspenseQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { useRef, useState, type ReactNode } from "react";
import { toast } from "sonner";
import { ImagePlus, Loader2, LogOut, Plus, Trash2 } from "lucide-react";
import { adminStatusQuery, formatPrice, listingsQuery } from "@/lib/listings.queries";
import { adminLogin, adminLogout, createListing, deleteListing } from "@/lib/listings.functions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription,
  AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";

export const Route = createFileRoute("/admin")({
  head: () => ({
    meta: [
      { title: "Espace agence — LYNESSA IMMO" },
      { name: "description", content: "Console de gestion des annonces LYNESSA IMMO." },
      { name: "robots", content: "noindex" },
      { property: "og:title", content: "Espace agence — LYNESSA IMMO" },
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
        <p className="mt-2 text-sm text-muted-foreground">Entrez le mot de passe administrateur pour gérer les annonces.</p>
        <form
          className="mt-6 space-y-4"
          onSubmit={(e) => {
            e.preventDefault();
            m.mutate(password);
          }}
        >
          <div className="space-y-2">
            <Label htmlFor="pwd">Mot de passe</Label>
            <Input id="pwd" type="password" autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} required />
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
  const [open, setOpen] = useState(false);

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

  return (
    <div className="mx-auto max-w-6xl px-5 pt-8 sm:px-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-sm font-semibold uppercase tracking-[0.18em] text-accent">Console admin</p>
          <h1 className="mt-1 font-display text-4xl font-medium">Vos annonces</h1>
          <p className="mt-1 text-sm text-muted-foreground">{listings.length} annonce{listings.length > 1 ? "s" : ""} en ligne</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" className="rounded-full" onClick={() => logoutM.mutate()}>
            <LogOut className="h-4 w-4" /> Déconnexion
          </Button>
          <Sheet open={open} onOpenChange={setOpen}>
            <SheetTrigger asChild>
              <Button className="rounded-full bg-accent text-accent-foreground hover:bg-accent/90">
                <Plus className="h-4 w-4" /> Nouvelle annonce
              </Button>
            </SheetTrigger>
            <SheetContent className="w-full overflow-y-auto sm:max-w-xl">
              <SheetHeader>
                <SheetTitle className="font-display text-2xl">Nouvelle annonce</SheetTitle>
              </SheetHeader>
              <NewListingForm onDone={() => setOpen(false)} />
            </SheetContent>
          </Sheet>
        </div>
      </div>

      <div className="mt-8 overflow-hidden rounded-3xl border border-border bg-card">
        {listings.length === 0 ? (
          <p className="p-12 text-center text-muted-foreground">Aucune annonce. Ajoutez la première !</p>
        ) : (
          <ul className="divide-y divide-border">
            {listings.map((l) => (
              <li key={l.id} className="grid grid-cols-[64px_minmax(0,1fr)_auto] items-center gap-4 p-4">
                <div className="h-16 w-16 overflow-hidden rounded-xl bg-muted">
                  {l.images[0] && <img src={l.images[0]} alt="" loading="lazy" className="h-full w-full object-cover" />}
                </div>
                <div className="min-w-0">
                  <Link to="/annonces/$id" params={{ id: l.id }} className="block truncate font-medium hover:underline">{l.title}</Link>
                  <p className="truncate text-sm text-muted-foreground">
                    {l.city} · {l.transaction === "location" ? "Location" : "Vente"} · {formatPrice(l.price, l.transaction)}
                    {l.featured ? " · Coup de cœur" : ""}
                  </p>
                </div>
                <AlertDialog>
                  <AlertDialogTrigger asChild>
                    <Button variant="ghost" size="icon" aria-label={`Supprimer ${l.title}`} className="text-destructive hover:bg-destructive/10 hover:text-destructive">
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </AlertDialogTrigger>
                  <AlertDialogContent>
                    <AlertDialogHeader>
                      <AlertDialogTitle>Supprimer cette annonce ?</AlertDialogTitle>
                      <AlertDialogDescription>« {l.title} » sera retirée du site. Cette action est définitive.</AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                      <AlertDialogCancel>Annuler</AlertDialogCancel>
                      <AlertDialogAction onClick={() => delM.mutate(l.id)} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">
                        Supprimer
                      </AlertDialogAction>
                    </AlertDialogFooter>
                  </AlertDialogContent>
                </AlertDialog>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}

function NewListingForm({ onDone }: { onDone: () => void }) {
  const qc = useQueryClient();
  const create = useServerFn(createListing);
  const fileRef = useRef<HTMLInputElement>(null);
  const [previews, setPreviews] = useState<string[]>([]);
  const m = useMutation({
    mutationFn: (fd: FormData) => create({ data: fd }),
    onSuccess: () => {
      toast.success("Annonce publiée");
      qc.invalidateQueries({ queryKey: ["listings"] });
      onDone();
    },
    onError: (e) => toast.error(e instanceof Error && e.message.length < 120 ? e.message : "Vérifiez les champs du formulaire"),
  });

  return (
    <form
      className="mt-6 space-y-5 px-4 pb-8"
      onSubmit={(e) => {
        e.preventDefault();
        m.mutate(new FormData(e.currentTarget));
      }}
    >
      <Field label="Titre" htmlFor="title"><Input id="title" name="title" required minLength={3} placeholder="Ex. Maison familiale avec jardin" /></Field>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Type d'annonce" htmlFor="transaction">
          <select id="transaction" name="transaction" className="h-10 w-full rounded-md border border-input bg-background px-3 text-sm">
            <option value="vente">À vendre</option>
            <option value="location">À louer</option>
          </select>
        </Field>
        <Field label="Type de bien" htmlFor="property_type">
          <select id="property_type" name="property_type" className="h-10 w-full rounded-md border border-input bg-background px-3 text-sm">
            {["Appartement", "Maison", "Villa", "Studio", "Loft", "Terrain", "Local commercial"].map((t) => <option key={t}>{t}</option>)}
          </select>
        </Field>
        <Field label="Prix (€) — mensuel si location" htmlFor="price"><Input id="price" name="price" type="number" min={0} required /></Field>
        <Field label="Ville" htmlFor="city"><Input id="city" name="city" required /></Field>
        <Field label="Surface (m²)" htmlFor="surface"><Input id="surface" name="surface" type="number" min={0} required /></Field>
        <Field label="Pièces" htmlFor="rooms"><Input id="rooms" name="rooms" type="number" min={0} defaultValue={1} required /></Field>
        <Field label="Chambres" htmlFor="bedrooms"><Input id="bedrooms" name="bedrooms" type="number" min={0} defaultValue={0} required /></Field>
      </div>
      <Field label="Description" htmlFor="description"><Textarea id="description" name="description" rows={5} /></Field>
      <div className="space-y-2">
        <Label>Photos (10 max)</Label>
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
          onChange={(e) => setPreviews(Array.from(e.target.files ?? []).slice(0, 10).map((f) => URL.createObjectURL(f)))}
        />
        {previews.length > 0 && (
          <div className="grid grid-cols-4 gap-2">
            {previews.map((p) => <img key={p} src={p} alt="" className="aspect-square rounded-xl object-cover" />)}
          </div>
        )}
      </div>
      <label className="flex items-center justify-between rounded-2xl bg-secondary p-4">
        <span className="text-sm font-medium">Mettre en avant (coup de cœur)</span>
        <Switch name="featured" />
      </label>
      <Button type="submit" size="lg" className="w-full rounded-full" disabled={m.isPending}>
        {m.isPending && <Loader2 className="h-4 w-4 animate-spin" />} Publier l'annonce
      </Button>
    </form>
  );
}

function Field({ label, htmlFor, children }: { label: string; htmlFor: string; children: ReactNode }) {
  return (
    <div className="space-y-2">
      <Label htmlFor={htmlFor}>{label}</Label>
      {children}
    </div>
  );
}
