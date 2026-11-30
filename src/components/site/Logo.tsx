export function LogoMark({ className = "h-8 w-8" }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" className={className} aria-hidden="true">
      <rect width="32" height="32" rx="9" className="fill-primary" />
      {/* Line-art monogram "L": the stem rises like a facade, the foot rests like a base line. */}
      <path
        d="M12 8v13h9"
        fill="none"
        stroke="currentColor"
        className="stroke-primary-foreground"
        strokeWidth="3"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {/* Terracotta keystone balancing the composition */}
      <circle cx="22.5" cy="9" r="2.25" className="fill-accent" />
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
