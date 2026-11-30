// Canonical site origin. Set SITE_URL in production (e.g. https://lyness-immobilier.com).
// When unset, absolute URLs fall back to the incoming request origin at runtime.
export function siteOrigin(requestOrigin?: string) {
  const fromEnv = process.env["SITE_URL"]?.replace(/\/+$/, "");
  return fromEnv || requestOrigin?.replace(/\/+$/, "") || "";
}

export function absoluteUrl(path: string, requestOrigin?: string) {
  return `${siteOrigin(requestOrigin)}${path}`;
}

export function canonicalLink(path: string, requestOrigin?: string) {
  return { rel: "canonical", href: absoluteUrl(path, requestOrigin) };
}
