import { HAS_SUPABASE, SUPABASE_ANON_KEY, SUPABASE_URL } from "./env";
import type { WidgetType } from "./types";

export interface PublicWidget { public_id: string; type: WidgetType; name: string; config: any; updated_at: string }

/** Lectura en servidor de un widget publicado (solo campos públicos, vía función segura). */
export async function fetchPublishedWidget(publicId: string): Promise<PublicWidget | null> {
  if (!HAS_SUPABASE || !/^[a-z0-9-]{8,64}$/i.test(publicId)) return null;
  try {
    const r = await fetch(`${SUPABASE_URL}/rest/v1/rpc/get_published_widget`, {
      method: "POST",
      headers: { apikey: SUPABASE_ANON_KEY, Authorization: `Bearer ${SUPABASE_ANON_KEY}`, "Content-Type": "application/json" },
      body: JSON.stringify({ p_public_id: publicId }),
      cache: "no-store",
    });
    if (!r.ok) return null;
    const rows = await r.json();
    return Array.isArray(rows) && rows[0] ? (rows[0] as PublicWidget) : null;
  } catch {
    return null;
  }
}
