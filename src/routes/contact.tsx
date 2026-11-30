import { createFileRoute } from "@tanstack/react-router";
import { Clock, Mail, MapPin, Phone } from "lucide-react";
import { canonicalLink } from "@/lib/site";

export const Route = createFileRoute("/contact")({
  head: () => ({
    meta: [
      { title: "Contact — Lyness Immobilier" },
      {
        name: "description",
        content:
          "Contactez l'agence Lyness Immobilier pour un achat, une vente, une location ou une estimation.",
      },
      { property: "og:title", content: "Contact — Lyness Immobilier" },
      { property: "og:description", content: "Parlons de votre projet immobilier." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
    links: process.env["SITE_URL"] ? [canonicalLink("/contact")] : [],
  }),
  component: Contact,
});

const items = [
  { icon: Phone, t: "Téléphone", v: "07 13 80 85 04 · 05 07 14 76 80", href: "tel:+2250713808504" },
  { icon: Mail, t: "E-mail", v: "sylla.sara@yahoo.fr", href: "mailto:sylla.sara@yahoo.fr" },
  { icon: MapPin, t: "Agence", v: "Avenue 21, Rue 24 — Treichville, Abidjan" },
  { icon: Clock, t: "Horaires", v: "Du lundi au samedi, 9h – 19h" },
];

function Contact() {
  return (
    <div className="mx-auto max-w-5xl px-5 pt-10 sm:px-8">
      <p className="text-sm font-semibold uppercase tracking-[0.18em] text-accent">Contact</p>
      <h1 className="mt-2 font-display text-5xl font-medium tracking-tight sm:text-6xl">
        Parlons de votre projet
      </h1>
      <p className="mt-4 max-w-2xl text-muted-foreground">
        Achat, vente, location ou estimation : notre équipe vous répond rapidement et vous
        accompagne à chaque étape.
      </p>
      <div className="mt-12 grid gap-4 sm:grid-cols-2">
        {items.map(({ icon: Icon, t, v, href }) => {
          const body = (
            <>
              <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-primary text-primary-foreground">
                <Icon className="h-5 w-5" />
              </span>
              <span className="min-w-0">
                <span className="block text-sm text-muted-foreground">{t}</span>
                <span className="block break-words font-medium">{v}</span>
              </span>
            </>
          );
          return href ? (
            <a
              key={t}
              href={href}
              className="flex items-center gap-4 rounded-3xl border border-border bg-card p-6 transition hover:shadow-soft"
            >
              {body}
            </a>
          ) : (
            <div
              key={t}
              className="flex items-center gap-4 rounded-3xl border border-border bg-card p-6"
            >
              {body}
            </div>
          );
        })}
      </div>
    </div>
  );
}
