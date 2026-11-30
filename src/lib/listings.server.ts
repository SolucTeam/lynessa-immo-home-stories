import { createClient } from "@supabase/supabase-js";
import { useSession } from "@tanstack/react-start/server";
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
    cookie: { sameSite: "none" as const, secure: true, httpOnly: true, path: "/" },
  };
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
