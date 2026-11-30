import { Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { Menu, X } from "lucide-react";
import { LogoMark, Wordmark } from "./Logo";
import { cn } from "@/lib/utils";

const nav = [
  { to: "/", label: "Accueil" },
  { to: "/annonces", label: "Annonces" },
  { to: "/contact", label: "Contact" },
] as const;

export function Header() {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 12);
    on();
    window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, []);

  const linkCls =
    "py-2 text-muted-foreground transition-colors hover:text-foreground data-[status=active]:text-foreground data-[status=active]:underline data-[status=active]:underline-offset-8 data-[status=active]:decoration-accent data-[status=active]:decoration-2";

  return (
    <header
      className={cn(
        "sticky top-0 z-40 transition-colors duration-300",
        scrolled || open ? "border-b border-border bg-background/95 backdrop-blur-xl" : "bg-transparent",
      )}
    >
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-5 sm:px-8">
        <Link to="/" className="flex items-center gap-2.5" aria-label="Lynes Immobilier, accueil">
          <LogoMark />
          <span className="hidden min-[420px]:block">
            <Wordmark />
          </span>
        </Link>

        {/* Navigation complète : tablette et ordinateur */}
        <nav className="hidden items-center gap-7 text-[11px] font-semibold uppercase tracking-[0.18em] md:flex">
          {nav.map((n) => (
            <Link key={n.to} to={n.to} activeOptions={{ exact: n.to === "/" }} className={linkCls}>
              {n.label}
            </Link>
          ))}
          <Link
            to="/contact"
            className="bg-accent px-5 py-2.5 text-[11px] font-semibold uppercase tracking-widest text-accent-foreground transition-colors hover:bg-accent/90"
          >
            Estimer mon bien
          </Link>
        </nav>

        {/* Hamburger : mobile uniquement */}
        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          aria-expanded={open}
          aria-controls="mobile-nav"
          aria-label={open ? "Fermer le menu" : "Ouvrir le menu"}
          className="flex h-11 w-11 items-center justify-center border border-border bg-background/80 text-foreground md:hidden"
        >
          {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {/* Panneau mobile */}
      {open && (
        <nav
          id="mobile-nav"
          aria-label="Navigation mobile"
          className="border-t border-border bg-background md:hidden"
        >
          <ul className="mx-auto max-w-7xl px-5 py-2 sm:px-8">
            {nav.map((n) => (
              <li key={n.to} className="border-b border-border last:border-b-0">
                <Link
                  to={n.to}
                  activeOptions={{ exact: n.to === "/" }}
                  onClick={() => setOpen(false)}
                  className="block py-4 text-sm font-semibold uppercase tracking-[0.18em] text-foreground data-[status=active]:text-accent"
                >
                  {n.label}
                </Link>
              </li>
            ))}
            <li className="py-4">
              <Link
                to="/contact"
                onClick={() => setOpen(false)}
                className="block bg-accent px-5 py-3.5 text-center text-xs font-semibold uppercase tracking-widest text-accent-foreground transition-colors hover:bg-accent/90"
              >
                Estimer mon bien
              </Link>
            </li>
          </ul>
        </nav>
      )}
    </header>
  );
}
