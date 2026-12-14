import type { NextConfig } from "next";

const security = [
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
];

const nextConfig: NextConfig = {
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
