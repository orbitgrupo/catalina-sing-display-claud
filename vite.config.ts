import { defineConfig } from "vite";
import tailwindcss from "@tailwindcss/vite";
import tsConfigPaths from "vite-tsconfig-paths";
import viteReact from "@vitejs/plugin-react";
import { tanstackStart } from "@tanstack/react-start/plugin/vite";
import { nitro } from "nitro/vite";

// Config independiente, sin ninguna dependencia de Lovable. Arma el mismo
// pipeline (TanStack Start + Nitro + Tailwind + alias de rutas + React) para
// correr y compilar esta app en tu propio servidor.
export default defineConfig(({ command }) => ({
  css: { transformer: "lightningcss" },
  resolve: {
    alias: { "@": `${process.cwd()}/src` },
  },
  server: {
    host: true,
    port: 8080,
  },
  plugins: [
    tailwindcss(),
    tsConfigPaths({ projects: ["./tsconfig.json"] }),
    // Redirect TanStack Start's bundled server entry to src/server.ts (our SSR error wrapper).
    ...tanstackStart({ server: { entry: "server" } }),
    // nitro/vite solo hace falta al compilar para producción.
    ...(command === "build"
      ? [
          nitro({
            // Servidor Node normal: esta app guarda la configuración en un
            // archivo en disco (src/lib/server-config.ts), así que necesita
            // acceso al sistema de archivos y no puede correr en un worker
            // de edge tipo Cloudflare.
            preset: "node-server",
          }),
        ]
      : []),
    viteReact(),
  ],
}));
