"use client";
import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { useAuth } from "@/components/AuthProvider";
import { useToast } from "@/components/Toast";
import { IconCopy, IconEdit, IconEye, IconLink, IconPlus, IconTrash } from "@/components/Icons";
import { copyText } from "@/lib/clipboard";
import { publicWidgetUrl } from "@/lib/env";
import { WIDGET_LABELS, type WidgetRecord } from "@/lib/types";
import WidgetRenderer from "@/widgets/WidgetRenderer";
import { FitBox } from "@/widgets/shared";
import { WIDGET_TYPES } from "@/widgets/registry";

export default function MyWidgetsPage() {
  const { user, loading, store } = useAuth();
  const toast = useToast();
  const [items, setItems] = useState<WidgetRecord[] | null>(null);
  const [confirmId, setConfirmId] = useState<string | null>(null);

  const load = useCallback(async () => {
    try { setItems(await store.list()); } catch (e: any) { toast.show(e.message, "error"); setItems([]); }
  }, [store, toast.show]);

  useEffect(() => { if (!loading && user) void load(); }, [loading, user, load]);

  if (loading) return null;
  if (!user) {
    return (
      <div className="mx-auto max-w-md px-6 py-24 text-center">
        <h1 className="font-serif text-4xl font-semibold">Tu espacio de trabajo</h1>
        <p className="mt-3 text-borgona/70">Inicia sesión para ver, editar y publicar tus widgets. Cada cuenta tiene su propio espacio privado.</p>
        <Link href="/entrar?next=/mis-widgets" className="btn-primary mt-6">Entrar o crear cuenta</Link>
      </div>
    );
  }

  const act = async (fn: () => Promise<unknown>, ok: string) => {
    try { await fn(); toast.show(ok); await load(); } catch (e: any) { toast.show(e.message, "error"); }
  };

  return (
    <div className="mx-auto max-w-7xl px-6 py-12">
      <header className="mb-8 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-[11px] uppercase tracking-[0.4em] text-palo">Espacio de trabajo</p>
          <h1 className="mt-1 font-serif text-5xl font-semibold">Mis widgets</h1>
          {store.mode === "local" && <p className="mt-2 text-xs text-borgona/60">Modo local: tus widgets se guardan solo en este navegador.</p>}
        </div>
        <div className="flex flex-wrap gap-2">
          {WIDGET_TYPES.map((t) => <Link key={t} href={`/editor?tipo=${t}`} className="btn-secondary text-xs"><IconPlus width={14} /> {WIDGET_LABELS[t]}</Link>)}
        </div>
      </header>

      {items === null ? <p className="text-borgona/60">Cargando…</p> : items.length === 0 ? (
        <div className="card p-12 text-center">
          <p className="font-serif text-2xl">Aún no tienes widgets</p>
          <p className="mt-2 text-sm text-borgona/70">Elige uno para empezar.</p>
          <Link href="/widgets" className="btn-primary mt-6">Ver todos los widgets</Link>
        </div>
      ) : (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {items.map((w) => (
            <article key={w.id} className="card flex flex-col overflow-hidden">
              <Link href={`/editor?id=${w.id}`} className="block h-48 bg-gradient-to-b from-rosa-100 to-white" aria-label={`Editar ${w.name}`}>
                <div className="pointer-events-none h-full">
                  <FitBox mode="contain" maxScale={1} className="!h-full"><WidgetRenderer type={w.type} config={w.config} /></FitBox>
                </div>
              </Link>
              <div className="flex flex-1 flex-col gap-3 p-5">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <h3 className="truncate font-serif text-xl font-semibold">{w.name}</h3>
                    <p className="text-[11px] uppercase tracking-widest text-palo">{WIDGET_LABELS[w.type]} · {new Date(w.updated_at).toLocaleDateString("es")}</p>
                  </div>
                  <span className={`shrink-0 rounded-full px-2.5 py-1 text-[10px] font-medium ${w.is_published ? "bg-green-50 text-green-700" : "bg-rosa-100 text-borgona/70"}`}>{w.is_published ? "Publicado" : "Borrador"}</span>
                </div>
                <div className="mt-auto flex flex-wrap gap-1">
                  <Link href={`/editor?id=${w.id}`} className="btn-ghost text-xs"><IconEdit width={15} /> Editar</Link>
                  <button className="btn-ghost text-xs" onClick={() => act(() => store.duplicate(w.id), "Widget duplicado")}><IconCopy width={15} /> Duplicar</button>
                  <button className="btn-ghost text-xs" onClick={() => act(() => store.update(w.id, { is_published: !w.is_published }), w.is_published ? "Widget despublicado" : "Widget publicado")}>
                    <IconEye width={15} /> {w.is_published ? "Despublicar" : "Publicar"}
                  </button>
                  {w.is_published && <button className="btn-ghost text-xs" onClick={async () => { const ok = await copyText(publicWidgetUrl(w.public_id)); toast.show(ok ? "Enlace para Canva copiado" : publicWidgetUrl(w.public_id)); }}><IconLink width={15} /> Copiar enlace</button>}
                  {confirmId === w.id ? (
                    <span className="flex items-center gap-1 text-xs">
                      ¿Eliminar?
                      <button className="rounded-full bg-red-500 px-2 py-1 text-white" onClick={() => { setConfirmId(null); void act(() => store.remove(w.id), "Widget eliminado"); }}>Sí</button>
                      <button className="btn-ghost text-xs" onClick={() => setConfirmId(null)}>No</button>
                    </span>
                  ) : (
                    <button className="btn-ghost text-xs text-red-500" onClick={() => setConfirmId(w.id)}><IconTrash width={15} /> Eliminar</button>
                  )}
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
      {toast.node}
    </div>
  );
}
