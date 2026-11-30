import tailwindcss from "@tailwindcss/vite";
import { tanstackStart } from "@tanstack/react-start/plugin/vite";
import { defineConfig } from "vite";
import tsConfigPaths from "vite-tsconfig-paths";
import { nitro } from "nitro/vite";
import viteReact from "@vitejs/plugin-react";

export default defineConfig({
  server: {
    // Same port the owner already has bookmarked / shared.
    port: 8080,
  },
  plugins: [
    tsConfigPaths(),
    tanstackStart({
      // Redirect TanStack Start's bundled server entry to src/server.ts (our SSR error wrapper).
      server: { entry: "server" },
    }),
    // On Vercel, nitro auto-detects the platform from the VERCEL env var and
    // emits the right output. No preset here keeps local dev/build neutral.
    nitro(),
    viteReact(),
    tailwindcss(),
  ],
});
