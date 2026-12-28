"use client";
import { useState } from "react";
import { safeUrl, type SiteSettings } from "@/lib/site";
import type { SiteStore } from "@/lib/siteStore";
import { Field, ImageField } from "./fields";

export default function SettingsForm({ section, settings, store, notify, onSaved }: {
  section: "textos" | "pagos"; settings: SiteSettings; store: SiteStore;
  notify: (t: string, k?: "ok" | "error") => void; onSaved: () => Promise<void>;
}) {
  const [s, setS] = useState(settings);
  const [terms, setTerms] = useState(settings.terms.join("\n"));
  const [busy, setBusy] = useState(false);
  const set = (k: keyof SiteSettings) => (v: string) => setS((x) => ({ ...x, [k]: v }));
  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (s.tiktok_url.trim() && !safeUrl(s.tiktok_url)) throw new Error("El enlace de TikTok debe empezar con https://");
      const digits = s.whatsapp.replace(/\D/g, "");
      if (digits && digits.length < 10) throw new Error("Escribe el WhatsApp con el código de país, por ejemplo 51 y luego tu número.");
      setBusy(true);
      await store.saveSettings({ ...s, whatsapp: digits, terms: [...new Set(terms.split("\n").map((t) => t.trim()).filter(Boolean))] });
      notify("Cambios guardados");
      await onSaved();
    } catch (er: any) { notify(er.message, "error"); } finally { setBusy(false); }
  };
  return (
    <form onSubmit={submit} className="card max-w-2xl space-y-5 p-6">
      {section === "textos" ? (
        <>
          <Field label="Título de la portada" required value={s.hero_title} onChange={set("hero_title")} />
          <Field label="Texto de la portada" rows={3} value={s.hero_subtitle} onChange={set("hero_subtitle")} />
          <Field label="Sobre Bocetin Digital" rows={5} value={s.about} onChange={set("about")} />
          <Field label="Condiciones de uso" rows={10} hint="Una condición por línea." value={terms} onChange={setTerms} />
        </>
      ) : (
        <>
          <Field label="WhatsApp" type="tel" hint="Con código de país. Aquí llegan los pedidos." value={s.whatsapp} onChange={set("whatsapp")} />
          <Field label="Enlace de TikTok" placeholder="https://" value={s.tiktok_url} onChange={set("tiktok_url")} />
          <Field label="Número de Yape" type="tel" hint="Será visible en cada producto." value={s.yape_number} onChange={set("yape_number")} />
          <Field label="Nombre que aparece en Yape" value={s.yape_name} onChange={set("yape_name")} />
          <ImageField label="Código QR de Yape" value={s.yape_qr_url} onChange={set("yape_qr_url")} upload={(f) => store.uploadImage(f)} onError={(m) => notify(m, "error")} />
        </>
      )}
      <button className="btn-primary !px-8" disabled={busy}>{busy ? "Guardando…" : "Guardar cambios"}</button>
    </form>
  );
}
