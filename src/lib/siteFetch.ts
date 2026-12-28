import { HAS_SUPABASE, SUPABASE_ANON_KEY, SUPABASE_URL } from "./env";
import { DEFAULT_SETTINGS, DEFAULT_SITE, type Product, type SiteData } from "./site";

async function rest<T>(path: string): Promise<T[]> {
  const r = await fetch(`${SUPABASE_URL}/rest/v1/${path}`, {
    headers: { apikey: SUPABASE_ANON_KEY, Authorization: `Bearer ${SUPABASE_ANON_KEY}` },
    cache: "no-store",
  });
  if (!r.ok) throw new Error(`Supabase ${r.status}`);
  return r.json();
}

/**
 * Lectura en servidor del contenido público. Mientras no se haya guardado nada
 * desde el panel (o si la base de datos no responde) se muestra el catálogo inicial.
 */
export async function fetchSite(): Promise<SiteData> {
  if (!HAS_SUPABASE) return DEFAULT_SITE;
  try {
    const [settings, products] = await Promise.all([
      rest<{ data: Partial<SiteData["settings"]> }>("site_settings?id=eq.1&select=data"),
      rest<Product>("products?is_published=eq.true&select=*&order=position"),
    ]);
    if (!settings[0]) return DEFAULT_SITE;
    return { settings: { ...DEFAULT_SETTINGS, ...settings[0].data }, products };
  } catch (e) {
    console.error("No se pudo leer el contenido del sitio:", e);
    return DEFAULT_SITE;
  }
}
