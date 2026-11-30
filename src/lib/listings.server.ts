import { createClient } from "@supabase/supabase-js";
import { getRequestHeaders, useSession } from "@tanstack/react-start/server";
import type { Database } from "@/integrations/supabase/types";
import { safeEqual } from "./listings.utils";

export function publicClient() {
  const key = process.env["SUPABASE_PUBLISHABLE_KEY"]!;
  return createClient<Database>(process.env["SUPABASE_URL"]!, key, {
    auth: { storage: undefined, persistSession: false, autoRefreshToken: false },
    global: {
      fetch: (input, init) => {
        const h = new Headers(init?.headers);
        if (key.startsWith("sb_") && h.get("Authorization") === `Bearer ${key}`)
          h.delete("Authorization");
        h.set("apikey", key);
        return fetch(input, { ...init, headers: h });
      },
    },
  });
}

function sessionConfig() {
  return {
    password: process.env["SESSION_SECRET"]!,
    name: "lynessa-admin",
    maxAge: 60 * 60 * 12,
    // sameSite lax: the admin console is same-site only; "none" was a Lovable
    // iframe requirement and needlessly widens the CSRF surface.
    cookie: { sameSite: "lax" as const, secure: true, httpOnly: true, path: "/" },
  };
}

/*
 * Brute-force protection for adminLogin. In-memory per server instance: not
 * perfect across serverless invocations, but combined with the per-attempt
 * delay it makes online guessing impractical for a single-password console.
 */
const WINDOW_MS = 10 * 60 * 1000;
const MAX_ATTEMPTS = 5;
const attempts = new Map<string, { n: number; resetAt: number }>();

export function clientIp(): string {
  try {
    const h = getRequestHeaders();
    const fwd = h.get("x-forwarded-for");
    if (typeof fwd === "string" && fwd.length > 0) return fwd.split(",")[0]!.trim();
    return h.get("x-real-ip") ?? "unknown";
  } catch {
    return "unknown";
  }
}

export function isRateLimited(ip: string): boolean {
  const a = attempts.get(ip);
  return !!a && a.n >= MAX_ATTEMPTS && Date.now() < a.resetAt;
}

export function rateLimitMinutesLeft(ip: string): number {
  const a = attempts.get(ip);
  if (!a) return 0;
  return Math.max(1, Math.ceil((a.resetAt - Date.now()) / 60_000));
}

export function recordFailedAttempt(ip: string): void {
  const now = Date.now();
  const a = attempts.get(ip);
  if (!a || now >= a.resetAt) attempts.set(ip, { n: 1, resetAt: now + WINDOW_MS });
  else a.n += 1;
}

export function clearAttempts(ip: string): void {
  attempts.delete(ip);
}

export async function getAdminSession() {
  // TanStack Start's useSession is a server-side session helper, not a React hook:
  // the rules-of-hooks warning is a false positive here.
  // eslint-disable-next-line react-hooks/rules-of-hooks
  return useSession<{ admin?: boolean }>(sessionConfig());
}

export async function isAdmin() {
  const s = await getAdminSession();
  return s.data.admin === true;
}

export async function requireAdmin() {
  if (!(await isAdmin())) throw new Error("Non autorisé");
}
