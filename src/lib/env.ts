export const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL || "";
export const SUPABASE_ANON_KEY = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || "";
export const HAS_SUPABASE = Boolean(SUPABASE_URL && SUPABASE_ANON_KEY && !SUPABASE_URL.includes("TU-PROYECTO"));

export function siteOrigin(): string {
  const env = process.env.NEXT_PUBLIC_SITE_URL;
  if (env) return env.replace(/\/$/, "");
  if (typeof window !== "undefined") return window.location.origin;
  return "";
}

/** Enlace para compartir o pegar en Canva: siempre en la dirección publicada. */
export function publicWidgetUrl(publicId: string): string {
  return `${process.env.NEXT_PUBLIC_WIDGETS_ORIGIN || siteOrigin()}/w/${publicId}`;
}

/** true solo en la vista previa compilada como página única (sin servidor). */
export const IS_PREVIEW = process.env.NEXT_PUBLIC_PREVIEW === "1";
