export function LogoMark({ className = "h-8 w-8" }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" className={className} aria-hidden="true">
      <rect width="32" height="32" rx="9" className="fill-primary" />
      <path d="M8 23V13.5L16 8l8 5.5V23h-5.5v-6h-5v6H8z" className="fill-primary-foreground" />
      <circle cx="23.5" cy="9.5" r="2.5" className="fill-accent" />
    </svg>
  );
}
