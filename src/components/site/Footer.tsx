import { Link } from "@tanstack/react-router";
import { LogoMark } from "./Logo";

export function Footer() {
  return (
    <footer className="mt-20 bg-primary text-primary-foreground sm:mt-28">
      <div className="mx-auto max-w-7xl px-5 py-16 sm:px-8">
        <p className="font-display text-[clamp(2.5rem,8vw,6rem)] font-light leading-none tracking-tight">
          Lyness <em className="italic text-accent">Immobilier</em>
        </p>
        <div className="mt-12 grid gap-10 border-t border-primary-foreground/15 pt-10 text-sm md:grid-cols-3">
          <div>
            <div className="flex items-center gap-2.5">
              <LogoMark className="h-8 w-8 rounded-sm ring-1 ring-primary-foreground/20" />
              <span className="font-display text-lg font-semibold">Lyness Immobilier</span>
            </div>
            <p className="mt-4 max-w-xs text-primary-foreground/70">
              Votre agence immobilière de confiance pour acheter, vendre ou louer en toute sérénité.
            </p>
          </div>
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-accent">
              Navigation
            </p>
            <ul className="mt-4 space-y-2.5 text-primary-foreground/70">
              <li>
                <Link to="/annonces" className="hover:text-primary-foreground">
                  Toutes les annonces
                </Link>
              </li>
              <li>
                <Link
                  to="/annonces"
                  search={{ type: "vente" }}
                  className="hover:text-primary-foreground"
                >
                  Acheter
                </Link>
              </li>
              <li>
                <Link
                  to="/annonces"
                  search={{ type: "location" }}
                  className="hover:text-primary-foreground"
                >
                  Louer
                </Link>
              </li>
              <li>
                <Link to="/contact" className="hover:text-primary-foreground">
                  Contact
                </Link>
              </li>
            </ul>
          </div>
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-accent">
              Nous joindre
            </p>
            <ul className="mt-4 space-y-2.5 text-primary-foreground/70">
              <li>
                <a href="tel:+2250713808504" className="hover:text-primary-foreground">
                  07 13 80 85 04
                </a>
              </li>
              <li>
                <a href="tel:+2250507147680" className="hover:text-primary-foreground">
                  05 07 14 76 80
                </a>
              </li>
              <li>
                <a href="mailto:sylla.sara@yahoo.fr" className="hover:text-primary-foreground">
                  sylla.sara@yahoo.fr
                </a>
              </li>
              <li>Avenue 21, Rue 24 — Treichville, Abidjan</li>
              <li>Du lundi au samedi, 9h – 19h</li>
            </ul>
          </div>
        </div>
      </div>
      <div className="border-t border-primary-foreground/10">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-2 px-5 py-5 text-xs text-primary-foreground/60 sm:px-8">
          <span>© {new Date().getFullYear()} Lyness Immobilier. Tous droits réservés.</span>
          <Link to="/admin" className="hover:text-primary-foreground">
            Espace agence
          </Link>
        </div>
      </div>
    </footer>
  );
}
