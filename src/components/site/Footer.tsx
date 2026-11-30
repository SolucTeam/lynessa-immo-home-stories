import { Link } from "@tanstack/react-router";
import { LogoMark } from "./Logo";

export function Footer() {
  return (
    <footer className="mt-24 bg-primary text-primary-foreground">
      <div className="mx-auto grid max-w-7xl gap-10 px-5 py-14 sm:px-8 md:grid-cols-3">
        <div>
          <div className="flex items-center gap-2.5">
            <LogoMark className="h-8 w-8 rounded-lg ring-1 ring-primary-foreground/20" />
            <span className="font-display text-lg font-semibold">Lyness Immobilier</span>
          </div>
          <p className="mt-4 max-w-xs text-sm text-primary-foreground/70">
            Votre agence immobilière de confiance pour acheter, vendre ou louer en toute sérénité.
          </p>
        </div>
        <div className="text-sm">
          <p className="font-semibold">Navigation</p>
          <ul className="mt-3 space-y-2 text-primary-foreground/70">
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
        <div className="text-sm">
          <p className="font-semibold">Nous joindre</p>
          <ul className="mt-3 space-y-2 text-primary-foreground/70">
            <li>contact@lynessa-immo.fr</li>
            <li>01 23 45 67 89</li>
            <li>Du lundi au samedi, 9h – 19h</li>
          </ul>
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
