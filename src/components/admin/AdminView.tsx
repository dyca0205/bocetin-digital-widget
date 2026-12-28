"use client";
import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { useAuth } from "@/components/AuthProvider";
import { IconDown, IconUp } from "@/components/Icons";
import { useSite } from "@/components/site/SiteProvider";
import { useToast } from "@/components/Toast";
import { isCourse, priceLabel, type Product, type SiteData } from "@/lib/site";
import { getSiteStore } from "@/lib/siteStore";
import ProductForm from "./ProductForm";
import SettingsForm from "./SettingsForm";
import WidgetPasswordForm from "./WidgetPasswordForm";

const TABS = [["productos", "Productos"], ["cursos", "Cursos"], ["textos", "Textos"], ["pagos", "Pagos y contacto"], ["widgets", "Contraseña de widgets"]] as const;
const blank = (position: number, kind: Product["kind"]): Product => ({ id: "", name: "", kind, summary: "", includes: [], image_url: "", video_url: "", price_pen: null, price_usd: null, hotmart_url: "", paypal_url: "", is_published: true, position });

export default function AdminView() {
  const { user, loading } = useAuth();
  const [store] = useState(getSiteStore);
  const { refresh } = useSite();
  const { show, node } = useToast();
  const [admin, setAdmin] = useState<boolean | null>(null);
  const [data, setData] = useState<SiteData | null>(null);
  const [tab, setTab] = useState<(typeof TABS)[number][0]>("productos");
  const [editing, setEditing] = useState<Product | null>(null);
  const [confirm, setConfirm] = useState("");
  const [busy, setBusy] = useState(false);

  const load = useCallback(async () => {
    try { setData(await store.load()); await refresh(); } catch (e: any) { show(e.message, "error"); }
  }, [store, refresh, show]);

  useEffect(() => {
    if (loading) return;
    if (!user) { setAdmin(false); return; }
    let alive = true;
    store.isAdmin().then((ok) => { if (!alive) return; setAdmin(ok); if (ok) void load(); });
    return () => { alive = false; };
  }, [loading, user, store, load]);

  if (loading || (user && admin === null)) return <p className="px-6 py-24 text-center">Cargando…</p>;
  if (!user || !admin) {
    return (
      <div className="mx-auto max-w-md px-6 py-24 text-center">
        <h1 className="font-serif text-4xl font-semibold">Panel de administración</h1>
        <p className="mt-3">{user ? "Tu cuenta no tiene permiso para administrar esta página." : "Entra con tu cuenta para editar la página."}</p>
        {!user && <Link href="/entrar?next=/admin" className="btn-primary mt-6">Entrar</Link>}
      </div>
    );
  }

  const run = async (fn: () => Promise<void>, ok: string) => {
    setBusy(true);
    try { await fn(); show(ok); await load(); } catch (e: any) { show(e.message, "error"); } finally { setBusy(false); }
  };
  const all = data?.products ?? [];
  const courses = tab === "cursos";
  const products = all.filter((p) => isCourse(p) === courses);
  const move = (i: number, d: number) => {
    const ids = all.map((p) => p.id);
    const a = ids.indexOf(products[i].id), b = ids.indexOf(products[i + d].id);
    [ids[a], ids[b]] = [ids[b], ids[a]];
    void run(() => store.reorder(ids), "Orden actualizado");
  };

  return (
    <div className="mx-auto max-w-7xl px-6 py-10">
      {store.mode === "local" && (
        <p className="mb-6 rounded-2xl bg-rosa-100 px-5 py-4">Versión de prueba: lo que cambies aquí se guarda solo en este navegador y nadie más lo ve. Al conectar Supabase, el panel pedirá tu cuenta y los cambios se verán en la página.</p>
      )}
      {editing ? (
        <ProductForm key={editing.id || "nuevo"} product={editing} taken={all.map((p) => p.id)} store={store} notify={show}
          onCancel={() => setEditing(null)} onDone={async () => { await load(); setEditing(null); window.scrollTo(0, 0); }} />
      ) : (
        <>
          <h1 className="font-serif text-4xl font-semibold sm:text-5xl">Administrar mi página</h1>
          <div className="mb-8 mt-6 flex gap-1 overflow-x-auto border-b border-rosa-200" role="group" aria-label="Secciones del panel">
            {TABS.map(([k, l]) => (
              <button key={k} aria-pressed={tab === k} onClick={() => setTab(k)} className={`-mb-px whitespace-nowrap border-b-2 px-4 py-3 ${tab === k ? "border-borgona font-medium" : "border-transparent hover:border-rosa-200"}`}>{l}</button>
            ))}
          </div>
          {!data ? <p>Cargando…</p> : tab === "widgets" ? (
            <WidgetPasswordForm store={store} notify={show} />
          ) : tab === "textos" || tab === "pagos" ? (
            <SettingsForm key={tab} section={tab} settings={data.settings} store={store} notify={show} onSaved={load} />
          ) : (
            <>
              <button className="btn-primary mb-5" onClick={() => { setEditing(blank(all.reduce((m, p) => Math.max(m, p.position + 1), 0), courses ? "clase" : "plantilla")); window.scrollTo(0, 0); }}>{courses ? "Agregar curso" : "Agregar producto"}</button>
              {products.length === 0 && <p className="rounded-3xl bg-white p-8 shadow-soft">{courses ? "Todavía no hay cursos. Agrega el primero con su foto, precio y enlace." : "Todavía no hay productos."}</p>}
              {products.length > 0 && <ul className="divide-y divide-rosa-200/70 overflow-hidden rounded-3xl bg-white shadow-soft">
                {products.map((p, i) => (
                  <li key={p.id} className="flex flex-wrap items-center gap-x-4 gap-y-2 p-3 sm:px-5">
                    <span className="flex flex-col">
                      <button disabled={busy || i === 0} onClick={() => move(i, -1)} aria-label={`Subir ${p.name}`} className="p-1 disabled:opacity-25"><IconUp /></button>
                      <button disabled={busy || i === products.length - 1} onClick={() => move(i, 1)} aria-label={`Bajar ${p.name}`} className="p-1 disabled:opacity-25"><IconDown /></button>
                    </span>
                    <span className="h-14 w-14 shrink-0 overflow-hidden rounded-xl bg-rosa-100">{p.image_url && <img src={p.image_url} alt="" className="h-full w-full object-cover" />}</span>
                    <span className="min-w-0 flex-1 basis-40">
                      <span className="block font-medium">{p.name}</span>
                      <span className="block text-sm text-borgona/80">{priceLabel(p) || "Sin precio"}{!p.is_published && " · Oculto"}</span>
                    </span>
                    <span className="flex flex-wrap items-center gap-1">
                      <button className="btn-secondary" onClick={() => { setEditing(p); window.scrollTo(0, 0); }}>Editar</button>
                      <button className="btn-ghost" disabled={busy} onClick={() => run(() => store.saveProduct({ ...p, is_published: !p.is_published }), p.is_published ? "Producto oculto" : "Producto visible")}>{p.is_published ? "Ocultar" : "Mostrar"}</button>
                      {confirm === p.id ? (
                        <>
                          <button className="rounded-full bg-red-700 px-3 py-2 text-sm text-white" disabled={busy} onClick={() => { setConfirm(""); void run(() => store.removeProduct(p.id), "Producto eliminado"); }}>Eliminar con sus archivos</button>
                          <button className="btn-ghost" onClick={() => setConfirm("")}>Cancelar</button>
                        </>
                      ) : <button className="btn-ghost" onClick={() => setConfirm(p.id)}>Eliminar</button>}
                    </span>
                  </li>
                ))}
              </ul>}
            </>
          )}
        </>
      )}
      {node}
    </div>
  );
}
