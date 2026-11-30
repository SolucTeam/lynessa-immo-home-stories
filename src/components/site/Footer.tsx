import { Link } from "@tanstack/react-router";
import { LogoMark, Wordmark } from "./Logo";
import { Button } from "@/components/ui/button";

export function Footer() {
  return (
    <footer className="mt-20 bg-primary text-primary-foreground sm:mt-28">
      {/* — Appel à l'action — */}
      <div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-6 border-b border-primary-foreground/15 px-5 py-12 sm:flex-row sm:items-center sm:px-8 sm:py-14">
        <p className="font-display text-3xl font-light leading-tight sm:text-4xl">
          Un projet immobilier&nbsp;? <em className="italic text-accent">Parlons-en.</em>
        </p>
        <Button
          asChild
          size="lg"
          className="shrink-0 bg-accent px-8 text-xs font-semibold uppercase tracking-widest text-accent-foreground hover:bg-accent/90"
        >
          <Link to="/contact">Nous contacter</Link>
        </Button>
      </div>

      {/* — Colonnes — */}
      <div className="mx-auto grid max-w-7xl gap-10 px-5 py-12 sm:grid-cols-2 sm:px-8 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)_minmax(0,1fr)]">
        <div>
          <Link to="/" className="flex items-center gap-2.5" aria-label="Lyness Immobilier, accueil">
            <LogoMark />
            <Wordmark />
          </Link>
          <p className="mt-5 max-w-xs text-sm leading-relaxed text-primary-foreground/70">
            Agence immobilière indépendante à Treichville. Biens vérifiés, accompagnement
            personnalisé, du premier contact à la signature.
          </p>
          <p className="mt-6 text-sm tabular-nums text-primary-foreground/70">
            <a href="tel:+2250713808504" className="hover:text-primary-foreground">
              07 13 80 85 04
            </a>
            {" · "}
            <a href="tel:+2250507147680" className="hover:text-primary-foreground">
              05 07 14 76 80
            </a>
          </p>
        </div>

        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-accent">
            Navigation
          </p>
          <ul className="mt-5 space-y-3 text-sm">
            <li>
              <Link to="/annonces" className="text-primary-foreground/75 hover:text-primary-foreground">
                Toutes les annonces
              </Link>
            </li>
            <li>
              <Link
                to="/annonces"
                search={{ type: "vente" }}
                className="text-primary-foreground/75 hover:text-primary-foreground"
              >
                Acheter
              </Link>
            </li>
            <li>
              <Link
                to="/annonces"
                search={{ type: "location" }}
                className="text-primary-foreground/75 hover:text-primary-foreground"
              >
                Louer
              </Link>
            </li>
            <li>
              <Link to="/contact" className="text-primary-foreground/75 hover:text-primary-foreground">
                Contact
              </Link>
            </li>
          </ul>
        </div>

        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-accent">
            L'agence
          </p>
          <ul className="mt-5 space-y-3 text-sm text-primary-foreground/75">
            <li>
              <a
                href="mailto:sylla.sara@yahoo.fr"
                className="break-words hover:text-primary-foreground"
              >
                sylla.sara@yahoo.fr
              </a>
            </li>
            <li>Avenue 21, Rue 24</li>
            <li>Treichville, Abidjan</li>
            <li>Du lundi au samedi, 9h – 19h</li>
          </ul>
        </div>
      </div>

      {/* — Barre légale — */}
      <div className="border-t border-primary-foreground/15">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-2 px-5 py-5 text-xs text-primary-foreground/60 sm:px-8">
          <span>© {new Date().getFullYear()} Lyness Immobilier — Tous droits réservés</span>
          <span className="hidden sm:inline">Treichville, Abidjan</span>
          <Link to="/admin" className="hover:text-primary-foreground">
            Espace agence
          </Link>
        </div>
      </div>
    </footer>
  );
}
