"use client";
import { useState } from "react";
import { whatsappUrl } from "@/lib/site";
import { useSite } from "./SiteProvider";

export default function AccessForm({ next }: { next: string }) {
  const { settings } = useSite();
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const wa = whatsappUrl(settings.whatsapp, "Hola Bocetin Digital, quiero acceso a los widgets para mi invitación.");
  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true); setError("");
    try {
      const r = await fetch("/api/acceso", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ password }) });
      if (r.ok) { window.location.assign(next); return; }
      setError((await r.json().catch(() => null))?.error || "No pudimos comprobar la contraseña.");
    } catch { setError("Revisa tu conexión e inténtalo de nuevo."); }
    setBusy(false);
  };
  return (
    <div className="px-6 py-16">
      <form onSubmit={submit} className="card mx-auto max-w-md p-8">
        <h1 className="font-serif text-4xl font-semibold leading-tight">Crea tus widgets</h1>
        <p className="mt-3 leading-relaxed">Escribe la contraseña que recibiste con tu compra.</p>
        <label htmlFor="clave" className="mb-1.5 mt-6 block text-sm font-medium">Contraseña</label>
        <input id="clave" type="password" required maxLength={72} autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} aria-describedby={error ? "clave-error" : undefined} aria-invalid={Boolean(error)} className="campo w-full" />
        {error && <p id="clave-error" role="alert" className="mt-2 text-sm text-red-700">{error}</p>}
        <button className="btn-primary mt-5 w-full !py-3 !text-base" disabled={busy}>{busy ? "Comprobando…" : "Entrar"}</button>
        {wa && <p className="mt-5 text-sm">¿No tienes contraseña? <a href={wa} target="_blank" rel="noopener noreferrer" className="font-medium underline underline-offset-4">Pídela por WhatsApp</a></p>}
      </form>
    </div>
  );
}
