export function LogoMark({ className = "h-8 w-8" }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" className={className} aria-hidden="true">
      <rect width="32" height="32" rx="9" className="fill-primary" />
      {/* Stylised house: roof + walls + floor. The left wall and floor draw an "L". */}
      <path
        d="M8 15 16 8l8 7"
        fill="none"
        stroke="currentColor"
        className="stroke-primary-foreground"
        strokeWidth="3"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M10.5 14v9.5h11V14"
        fill="none"
        stroke="currentColor"
        className="stroke-primary-foreground"
        strokeWidth="3"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {/* Terracotta door */}
      <rect x="14.25" y="17.5" width="3.5" height="6" rx="1.25" className="fill-accent" />
    </svg>
  );
}

export function Wordmark() {
  return (
    <span className="flex items-baseline gap-2">
      <span className="font-display text-xl font-semibold tracking-tight">Lyness</span>
      <span className="text-[0.65rem] font-semibold uppercase tracking-[0.22em] text-muted-foreground">
        Immobilier
      </span>
    </span>
  );
}
