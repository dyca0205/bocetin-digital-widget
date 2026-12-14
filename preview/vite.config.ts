import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import { viteSingleFile } from "vite-plugin-singlefile";
import { fileURLToPath } from "node:url";

const r = (p: string) => fileURLToPath(new URL(p, import.meta.url));

// Compila la plataforma como una sola página HTML (modo local) para una vista previa en vivo.
export default defineConfig({
  root: r("."),
  plugins: [react(), tailwindcss(), viteSingleFile()],
  resolve: {
    alias: [
      { find: "next/link", replacement: r("./shims/link.tsx") },
      { find: "next/navigation", replacement: r("./shims/navigation.ts") },
      { find: /^@\//, replacement: r("../src/") + "/" },
    ],
  },
  define: {
    "process.env.NEXT_PUBLIC_SUPABASE_URL": JSON.stringify(""),
    "process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY": JSON.stringify(""),
    "process.env.NEXT_PUBLIC_SITE_URL": JSON.stringify(""),
    "process.env.NEXT_PUBLIC_PREVIEW": JSON.stringify("1"),
  },
  build: { outDir: r("./dist"), emptyOutDir: true, chunkSizeWarningLimit: 4000 },
});
