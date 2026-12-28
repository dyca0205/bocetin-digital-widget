"use client";
import { useEffect, useState } from "react";
import type { SiteStore } from "@/lib/siteStore";
import { Field } from "./fields";

const MIN = 8;

export default function WidgetPasswordForm({ store, notify }: { store: SiteStore; notify: (t: string, k?: "ok" | "error") => void }) {
  const [password, setPassword] = useState("");
  const [isSet, setIsSet] = useState<boolean | null>(null);
  const [busy, setBusy] = useState(false);
  useEffect(() => { if (store.mode === "supabase") store.widgetPasswordIsSet().then(setIsSet).catch((e) => notify(e.message, "error")); }, [store, notify]);
  if (store.mode === "local") return <p className="card max-w-2xl p-6">Aquí pondrás la contraseña de los widgets. Se activa al conectar Supabase.</p>;
  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    const p = password.trim();
    if (p.length < MIN) return notify(`Usa al menos ${MIN} caracteres.`, "error");
    if (new TextEncoder().encode(p).length > 72) return notify("La contraseña es demasiado larga.", "error");
    setBusy(true);
    try { await store.setWidgetPassword(p); setPassword(""); setIsSet(true); notify("Contraseña guardada"); }
    catch (er: any) { notify(er.message, "error"); } finally { setBusy(false); }
  };
  return (
    <form onSubmit={submit} className="card max-w-2xl space-y-5 p-6">
      <p className="leading-relaxed">Quien quiera crear o editar widgets tendrá que escribir esta contraseña. Los widgets que ya están en una invitación siguen funcionando sin ella.</p>
      {isSet === false && <p className="rounded-2xl bg-rosa-100 p-4">Todavía no hay contraseña. En la página publicada, los widgets quedan cerrados hasta que pongas una.</p>}
      <Field label={isSet ? "Contraseña nueva" : "Contraseña"} required value={password} onChange={setPassword} hint={`Mínimo ${MIN} caracteres. Anótala: no se puede volver a ver. Si la cambias, todos tendrán que escribir la nueva.`} />
      <button className="btn-primary !px-8" disabled={busy}>{busy ? "Guardando…" : "Guardar contraseña"}</button>
    </form>
  );
}
