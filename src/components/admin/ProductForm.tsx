"use client";
import { useEffect, useState } from "react";
import { KIND_LABELS, isCourse, safeUrl, slugify, type Product, type ProductKind } from "@/lib/site";
import type { SiteStore } from "@/lib/siteStore";
import DeliveryPanel from "./DeliveryPanel";
import { Field, ImageField } from "./fields";

const num = (v: string) => { const n = Number(v); return v.trim() === "" || !Number.isFinite(n) || n < 0 ? null : Math.round(n * 100) / 100; };

export default function ProductForm({ product, taken, store, notify, onDone, onCancel }: {
  product: Product; taken: string[]; store: SiteStore;
  notify: (t: string, k?: "ok" | "error") => void; onDone: () => Promise<void>; onCancel: () => void;
}) {
  const isNew = !product.id;
  const [p, setP] = useState(product);
  const [includes, setIncludes] = useState(product.includes.join("\n"));
  const [pen, setPen] = useState(product.price_pen?.toString() ?? "");
  const [usd, setUsd] = useState(product.price_usd?.toString() ?? "");
  const [link, setLink] = useState("");
  const [notes, setNotes] = useState("");
  const [ready, setReady] = useState(isNew);
  const [busy, setBusy] = useState(false);
  const set = <K extends keyof Product>(k: K, v: Product[K]) => setP((x) => ({ ...x, [k]: v }));

  useEffect(() => {
    if (isNew) return;
    let alive = true;
    store.getDelivery(product.id).then((d) => { if (alive) { setLink(d.link); setNotes(d.notes); setReady(true); } }).catch((e) => notify(e.message, "error"));
    return () => { alive = false; };
  }, [isNew, product.id, store, notify]);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const urls: [string, string][] = [["Hotmart", p.hotmart_url], ["PayPal", p.paypal_url], ["video", p.video_url], ["entrega", link]];
      for (const [n, u] of urls) if (u.trim() && !safeUrl(u)) throw new Error(`El enlace de ${n} no es válido. Debe empezar con https://`);
      let id = p.id;
      if (!id) {
        const base = slugify(p.name);
        if (!base) throw new Error("Escribe un nombre con letras o números.");
        id = base;
        for (let i = 2; taken.includes(id); i++) id = `${base.slice(0, 55)}-${i}`;
      }
      setBusy(true);
      await store.saveProduct({
        ...p, id, name: p.name.trim(), summary: p.summary.trim(), includes: [...new Set(includes.split("\n").map((x) => x.trim()).filter(Boolean))],
        price_pen: num(pen), price_usd: num(usd), hotmart_url: safeUrl(p.hotmart_url), paypal_url: safeUrl(p.paypal_url), video_url: safeUrl(p.video_url),
      });
      // Sin haber leído la entrega actual no se escribe, para no borrarla.
      if (ready && (!isNew || link.trim() || notes.trim())) await store.saveDelivery(id, { link: safeUrl(link), notes: notes.trim() });
      notify(isCourse(p) ? "Curso guardado" : "Producto guardado");
      await onDone();
    } catch (er: any) { notify(er.message, "error"); setBusy(false); }
  };

  return (
    <form onSubmit={submit} className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="font-serif text-3xl font-semibold">{isNew ? (isCourse(product) ? "Curso nuevo" : "Producto nuevo") : p.name || "Editar producto"}</h2>
        <button type="button" className="btn-ghost" onClick={onCancel}>Volver sin guardar</button>
      </div>
      <div className="grid gap-6 lg:grid-cols-2">
        <section className="card space-y-5 p-6">
          <h3 className="font-serif text-2xl font-semibold">Lo que ven tus clientes</h3>
          <Field label="Nombre" required value={p.name} onChange={(v) => set("name", v.slice(0, 120))} />
          <div>
            <label htmlFor="tipo" className="mb-1.5 block text-sm font-medium">Tipo</label>
            <select id="tipo" className="campo w-full" value={p.kind} onChange={(e) => set("kind", e.target.value as ProductKind)}>
              {Object.entries(KIND_LABELS).map(([k, l]) => <option key={k} value={k}>{l}</option>)}
            </select>
          </div>
          <ImageField label="Foto" value={p.image_url} onChange={(u) => set("image_url", u)} upload={(f) => store.uploadImage(f)} onError={(m) => notify(m, "error")} />
          <Field label="Descripción" rows={3} value={p.summary} onChange={(v) => set("summary", v.slice(0, 600))} />
          <Field label={isCourse(p) ? "Qué aprenderán" : "Qué incluye"} rows={6} hint="Escribe una cosa por línea." value={includes} onChange={setIncludes} />
          <Field label="Enlace de un video de muestra" placeholder="https://" value={p.video_url} onChange={(v) => set("video_url", v)} />
        </section>
        <div className="space-y-6">
          <section className="card space-y-5 p-6">
            <h3 className="font-serif text-2xl font-semibold">Precio y pago</h3>
            <div className="grid grid-cols-2 gap-4">
              <Field label="Precio en soles" type="number" value={pen} onChange={setPen} />
              <Field label="Precio en dólares" type="number" value={usd} onChange={setUsd} />
            </div>
            <Field label="Enlace de Hotmart" placeholder="https://pay.hotmart.com/…" value={p.hotmart_url} onChange={(v) => set("hotmart_url", v)} />
            <Field label="Enlace de PayPal" placeholder="https://www.paypal.com/…" hint="Los botones de pago aparecen cuando pegas su enlace. Yape se configura una sola vez en la pestaña Pagos y contacto." value={p.paypal_url} onChange={(v) => set("paypal_url", v)} />
          </section>
          <section className="card space-y-5 p-6">
            <h3 className="font-serif text-2xl font-semibold">Entrega (solo la ves tú)</h3>
            <Field label="Enlace de la plantilla, Drive o clase" placeholder="https://" value={link} onChange={setLink} />
            <Field label="Mensaje o notas para la entrega" rows={3} value={notes} onChange={(v) => setNotes(v.slice(0, 4000))} />
            {isNew ? <p className="text-sm">Guarda primero y vuelve a abrirlo para subir sus archivos.</p> : <DeliveryPanel id={p.id} store={store} notify={notify} />}
          </section>
        </div>
      </div>
      <div className="sticky bottom-0 -mx-6 flex flex-wrap items-center gap-4 border-t border-rosa-200 bg-white px-6 py-4">
        <button className="btn-primary !px-8" disabled={busy}>{busy ? "Guardando…" : isCourse(p) ? "Guardar curso" : "Guardar producto"}</button>
        <label className="flex items-center gap-2 text-sm"><input type="checkbox" className="h-5 w-5 accent-borgona" checked={p.is_published} onChange={(e) => set("is_published", e.target.checked)} /> Mostrar en la página</label>
      </div>
    </form>
  );
}
