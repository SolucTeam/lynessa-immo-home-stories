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
  {
    icon: Phone,
    t: "Téléphones",
    links: [
      { v: "07 13 80 85 04", href: "tel:+2250713808504" },
      { v: "05 07 14 76 80", href: "tel:+2250507147680" },
    ],
  },
  { icon: Mail, t: "E-mail", v: "sylla.sara@yahoo.fr", href: "mailto:sylla.sara@yahoo.fr" },
  { icon: MapPin, t: "Agence", v: "Avenue 21, Rue 24 — Treichville, Abidjan" },
  { icon: Clock, t: "Horaires", v: "Du lundi au samedi, 9h – 19h" },
];

function Contact() {
  return (
    <div className="mx-auto max-w-5xl px-5 pt-12 sm:px-8 sm:pt-16">
      <p className="text-[11px] font-semibold uppercase tracking-[0.28em] text-accent">Contact</p>
      <h1 className="mt-3 font-display text-5xl font-light tracking-tight sm:text-7xl">
        Parlons de <em className="italic text-accent">votre projet</em>
      </h1>
      <p className="mt-6 max-w-2xl leading-relaxed text-muted-foreground">
        Achat, vente, location ou estimation : notre équipe vous répond rapidement et vous
        accompagne à chaque étape.
      </p>
      <ul className="mt-14 border-t border-border">
        {items.map(({ icon: Icon, t, v, href, links }) => (
          <li
            key={t}
            className="grid gap-3 border-b border-border py-7 sm:grid-cols-[220px_minmax(0,1fr)] sm:items-center"
          >
            <span className="flex items-center gap-3 text-[11px] font-semibold uppercase tracking-[0.22em] text-muted-foreground">
              <Icon className="h-4 w-4 text-accent" /> {t}
            </span>
            {links ? (
              <span className="flex flex-wrap gap-x-6 gap-y-1">
                {links.map((l) => (
                  <a
                    key={l.href}
                    href={l.href}
                    className="font-medium underline-offset-4 hover:underline"
                  >
                    {l.v}
                  </a>
                ))}
              </span>
            ) : href ? (
              <a href={href} className="break-words font-medium underline-offset-4 hover:underline">
                {v}
              </a>
            ) : (
              <span className="break-words font-medium">{v}</span>
            )}
          </li>
        ))}
      </ul>
    </div>
  );
}
