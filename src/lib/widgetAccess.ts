import { HAS_SUPABASE, SUPABASE_ANON_KEY, SUPABASE_URL } from "./env";

/**
 * Contraseña compartida para crear y editar widgets. Solo se usa en el servidor.
 * Con Supabase la define la administración desde el panel; sin Supabase se lee
 * de la variable privada WIDGETS_PASSWORD. La cookie guarda un pase, nunca la
 * contraseña, y cambiar la contraseña invalida los pases anteriores.
 */
export const ACCESS_COOKIE = "bocetin_widgets";
export const PROTECTED = ["/widgets", "/mis-widgets", "/editor"];

async function rpc<T>(fn: string, args: Record<string, string> = {}): Promise<T> {
  const r = await fetch(`${SUPABASE_URL}/rest/v1/rpc/${fn}`, {
    method: "POST",
    headers: { apikey: SUPABASE_ANON_KEY, Authorization: `Bearer ${SUPABASE_ANON_KEY}`, "Content-Type": "application/json" },
    body: JSON.stringify(args),
    cache: "no-store",
  });
  if (!r.ok) throw new Error(`Supabase ${fn}: ${r.status}`);
  return r.json();
}

async function envPass(password: string): Promise<string> {
  const enc = new TextEncoder();
  const key = await crypto.subtle.importKey("raw", enc.encode(password), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  const sig = await crypto.subtle.sign("HMAC", key, enc.encode("bocetin-widgets-v1"));
  return Array.from(new Uint8Array(sig), (b) => b.toString(16).padStart(2, "0")).join("");
}

export async function passwordIsSet(): Promise<boolean> {
  return HAS_SUPABASE ? rpc<boolean>("widget_password_is_set") : Boolean(process.env.WIDGETS_PASSWORD);
}

/** Devuelve el pase si la contraseña es correcta, o null. */
export async function checkPassword(password: string): Promise<string | null> {
  if (HAS_SUPABASE) return rpc<string | null>("widget_access_enter", { p_password: password });
  const real = process.env.WIDGETS_PASSWORD;
  if (!real) return null;
  const pass = await envPass(real);
  return (await envPass(password)) === pass ? pass : null;
}

/** Ante cualquier fallo la página queda cerrada. */
export async function canUseWidgets(pass: string | undefined): Promise<boolean> {
  try {
    if (pass) {
      if (HAS_SUPABASE) { if (/^[0-9a-f-]{36}$/i.test(pass) && (await rpc<boolean>("widget_access_valid", { p_pass: pass }))) return true; }
      else if (process.env.WIDGETS_PASSWORD && pass === (await envPass(process.env.WIDGETS_PASSWORD))) return true;
    }
    // Solo en desarrollo y en vistas previas de Vercel: abierto hasta que exista una contraseña.
    const trial = process.env.VERCEL_ENV === "preview" || process.env.NODE_ENV === "development";
    return trial && !(await passwordIsSet());
  } catch (e) {
    console.error("No se pudo comprobar el acceso a los widgets:", e);
    return false;
  }
}

export function safeNext(next: unknown): string {
  return typeof next === "string" && PROTECTED.some((p) => next === p || next.startsWith(`${p}?`)) ? next : "/widgets";
}
