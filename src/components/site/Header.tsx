import { Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { LogoMark, Wordmark } from "./Logo";
import { cn } from "@/lib/utils";

const nav = [
  { to: "/", label: "Accueil" },
  { to: "/annonces", label: "Annonces" },
  { to: "/contact", label: "Contact" },
] as const;

export function Header() {
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 12);
    on();
    window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, []);
  return (
    <header
      className={cn(
        "sticky top-0 z-40 transition-colors duration-300",
        scrolled ? "border-b border-border bg-background/90 backdrop-blur-xl" : "bg-transparent",
      )}
    >
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-5 sm:px-8">
        <Link to="/" className="flex items-center gap-2.5" aria-label="Lyness Immobilier, accueil">
          <LogoMark />
          <span className="hidden min-[420px]:block">
            <Wordmark />
          </span>
        </Link>
        <nav className="flex items-center gap-4 text-[11px] font-semibold uppercase tracking-[0.18em] min-[420px]:gap-5 sm:gap-7">
          {nav.map((n) => (
            <Link
              key={n.to}
              to={n.to}
              activeOptions={{ exact: n.to === "/" }}
              className="py-2 text-muted-foreground transition-colors hover:text-foreground data-[status=active]:text-foreground data-[status=active]:underline data-[status=active]:underline-offset-8 data-[status=active]:decoration-accent data-[status=active]:decoration-2"
            >
              {n.label}
            </Link>
          ))}
          <Link
            to="/contact"
            className="hidden bg-accent px-5 py-2.5 text-[11px] font-semibold uppercase tracking-widest text-accent-foreground transition-colors hover:bg-accent/90 sm:inline-block"
          >
            Estimer mon bien
          </Link>
        </nav>
      </div>
    </header>
  );
}
