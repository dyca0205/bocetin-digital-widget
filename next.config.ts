import type { NextConfig } from "next";

const security = [
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
];

// Lo que empieza con NEXT_PUBLIC_ termina en el navegador de cualquiera: aquí solo puede ir la clave pública.
function checkSupabaseEnv() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL ?? "";
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? "";
  if (!url && !key) return;
  if (url.includes("TU-PROYECTO")) return;
  if (!/^https?:\/\/[^\s/]+$/.test(url)) throw new Error("NEXT_PUBLIC_SUPABASE_URL no es una dirección válida.");
  let isPublic = key.startsWith("sb_publishable_");
  if (key.startsWith("eyJ")) {
    try {
      isPublic = JSON.parse(Buffer.from(key.split(".")[1], "base64url").toString()).role === "anon";
    } catch {}
  }
  if (!isPublic || /\s/.test(key)) {
    throw new Error("NEXT_PUBLIC_SUPABASE_ANON_KEY debe ser la clave pública (sb_publishable_…), nunca la secreta.");
  }
}
checkSupabaseEnv();

// Las vistas previas de Vercel piden iniciar sesión: los enlaces que se copian para Canva
// deben usar siempre la dirección publicada.
const publicHost = process.env.VERCEL_ENV === "preview" ? process.env.VERCEL_PROJECT_PRODUCTION_URL : "";

const nextConfig: NextConfig = {
  env: { NEXT_PUBLIC_WIDGETS_ORIGIN: publicHost ? `https://${publicHost}` : "" },
  reactStrictMode: true,
  poweredByHeader: false,
  async headers() {
    return [
      // Páginas públicas de widgets: se permiten en iframes de cualquier sitio (Canva, Iframely, webs publicadas)
      { source: "/w/:path*", headers: [...security, { key: "Content-Security-Policy", value: "frame-ancestors *" }] },
      // Resto de la plataforma: no se puede incrustar (protección contra clickjacking)
      { source: "/((?!w/|api/oembed).*)", headers: [...security, { key: "X-Frame-Options", value: "SAMEORIGIN" }] },
    ];
  },
};

export default nextConfig;
