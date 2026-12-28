"use client";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useAuth } from "@/components/AuthProvider";
import { useToast } from "@/components/Toast";
import { IconCopy, IconDesktop, IconEye, IconLink, IconMobile, IconRedo, IconReset, IconSave, IconUndo, IconSparkle } from "@/components/Icons";
import { copyText } from "@/lib/clipboard";
import { IS_PREVIEW, publicWidgetUrl } from "@/lib/env";
import { WIDGET_LABELS, type WidgetRecord, type WidgetType } from "@/lib/types";
import { DEFAULTS, normalizeConfig } from "@/widgets/registry";
import WidgetRenderer from "@/widgets/WidgetRenderer";
import { FitBox } from "@/widgets/shared";
import ScratchPanel from "@/widgets/scratch/ScratchPanel";
import CountdownPanel from "@/widgets/countdown/CountdownPanel";
import LocketPanel from "@/widgets/locket/LocketPanel";
import { useHistory } from "./useHistory";

const DRAFT_KEY = (t: WidgetType) => `bocetin.draft.${t}`;

export default function Editor({ type: initialType, id }: { type: WidgetType; id?: string }) {
  const router = useRouter();
  const { user, loading, store } = useAuth();
  const toast = useToast();
  const [record, setRecord] = useState<WidgetRecord | null>(null);
  const [type, setType] = useState<WidgetType>(initialType);
  const [name, setName] = useState(`Mi ${WIDGET_LABELS[initialType]}`);
  const [savedSnapshot, setSavedSnapshot] = useState<string>("");
  const [busy, setBusy] = useState(false);
  const [device, setDevice] = useState<"desktop" | "mobile">("desktop");
  const [resetKey, setResetKey] = useState(0);
  const [revealKey, setRevealKey] = useState(0);
  const [locketOpen, setLocketOpen] = useState<boolean | undefined>(undefined);
  const [loadError, setLoadError] = useState("");
  const [panelOpen, setPanelOpen] = useState(true);
  const hist = useHistory<any>(normalizeConfig(initialType, undefined));
  const config = hist.value;

  // Carga del widget existente o del borrador
  useEffect(() => {
    if (loading) return;
    let alive = true;
    (async () => {
      if (id) {
        try {
          const w = await store.get(id);
          if (!alive) return;
          if (!w) { setLoadError("No encontramos este widget en tu espacio de trabajo."); return; }
          setRecord(w); setType(w.type); setName(w.name);
          const cfg = normalizeConfig(w.type, w.config);
          hist.reset(cfg);
          setSavedSnapshot(JSON.stringify({ n: w.name, c: cfg }));
        } catch (e: any) { setLoadError(e.message); }
      } else {
        try {
          const d = localStorage.getItem(DRAFT_KEY(initialType));
          if (d) { const p = JSON.parse(d); hist.reset(normalizeConfig(initialType, p.config)); if (p.name) setName(p.name); }
        } catch {}
      }
    })();
    return () => { alive = false; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id, loading, store]);

  const dirty = JSON.stringify({ n: name, c: config }) !== savedSnapshot;

  // Borrador local mientras no se ha guardado (por si hay que iniciar sesión)
  useEffect(() => {
    if (record) return;
    try { localStorage.setItem(DRAFT_KEY(type), JSON.stringify({ name, config })); } catch {}
  }, [config, name, record, type]);

  useEffect(() => {
    const h = (e: BeforeUnloadEvent) => { if (dirty && record) { e.preventDefault(); } };
    window.addEventListener("beforeunload", h);
    return () => window.removeEventListener("beforeunload", h);
  }, [dirty, record]);

  // Atajos de teclado
  useEffect(() => {
    const h = (e: KeyboardEvent) => {
      const mod = e.metaKey || e.ctrlKey;
      if (!mod) return;
      const k = e.key.toLowerCase();
      if (k === "z" && !e.shiftKey) { e.preventDefault(); hist.undo(); }
      else if ((k === "z" && e.shiftKey) || k === "y") { e.preventDefault(); hist.redo(); }
      else if (k === "s") { e.preventDefault(); void save(); }
    };
    window.addEventListener("keydown", h);
    return () => window.removeEventListener("keydown", h);
  });

  const needLogin = store.mode === "supabase" && !user;
  const goLogin = () => {
    try { localStorage.setItem(DRAFT_KEY(type), JSON.stringify({ name, config })); } catch {}
    router.push(`/entrar?next=${encodeURIComponent(`/editor?tipo=${type}`)}`);
  };

  const save = useCallback(async (opts?: { publish?: boolean }): Promise<WidgetRecord | null> => {
    if (needLogin) { goLogin(); return null; }
    setBusy(true);
    try {
      let w: WidgetRecord;
      if (record) {
        w = await store.update(record.id, { name, config, ...(opts?.publish ? { is_published: true } : {}) });
      } else {
        w = await store.create({ type, name, config });
        if (opts?.publish) w = await store.update(w.id, { is_published: true });
        try { localStorage.removeItem(DRAFT_KEY(type)); } catch {}
        router.replace(`/editor?id=${w.id}`);
      }
      setRecord(w);
      setSavedSnapshot(JSON.stringify({ n: name, c: config }));
      return w;
    } catch (e: any) {
      toast.show(e.message || "No se pudo guardar.", "error");
      return null;
    } finally { setBusy(false); }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [record, name, config, type, store, needLogin]);

  const onSave = async () => { const w = await save(); if (w) toast.show("Widget guardado"); };
  const onSaveAsNew = async () => {
    if (needLogin) return goLogin();
    setBusy(true);
    try {
      const w = await store.create({ type, name: `${name} (nuevo)`.slice(0, 120), config });
      toast.show("Guardado como nuevo widget");
      router.push(`/editor?id=${w.id}`);
    } catch (e: any) { toast.show(e.message, "error"); } finally { setBusy(false); }
  };
  const onDuplicate = async () => {
    if (needLogin) return goLogin();
    const base = record || (await save());
    if (!base) return;
    try {
      const w = await store.duplicate(base.id);
      toast.show("Widget duplicado");
      router.push(`/editor?id=${w.id}`);
    } catch (e: any) { toast.show(e.message, "error"); }
  };
  const onCopyCanva = async () => {
    const w = await save({ publish: true });
    if (!w) return;
    if (IS_PREVIEW) { toast.show("Widget publicado. El enlace para Canva se genera cuando la plataforma está desplegada en Vercel."); return; }
    const url = publicWidgetUrl(w.public_id);
    const ok = await copyText(url);
    toast.show(ok ? "Enlace copiado. Pégalo en Canva → Apps → Embed" : url, ok ? "ok" : "error");
  };
  const onPreview = async () => {
    if (IS_PREVIEW) { const w = await save({ publish: true }); if (w) router.push(`/w/${w.public_id}`); return; }
    const tab = window.open("about:blank", "_blank");
    const w = await save({ publish: true });
    if (!w) { tab?.close(); return; }
    const url = `/w/${w.public_id}`;
    if (tab) tab.location.href = new URL(url, window.location.origin).href; else window.location.href = url;
  };
  const onTogglePublish = async () => {
    if (!record) { const w = await save({ publish: true }); if (w) toast.show("Widget publicado"); return; }
    try {
      const w = await store.update(record.id, { is_published: !record.is_published });
      setRecord(w);
      toast.show(w.is_published ? "Widget publicado" : "Widget despublicado: el enlace deja de mostrarse");
    } catch (e: any) { toast.show(e.message, "error"); }
  };
  const upload = useCallback(async (f: File) => {
    if (needLogin) { goLogin(); throw new Error("Inicia sesión para subir fotos."); }
    return store.uploadImage(f);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [store, needLogin]);

  const panel = useMemo(() => {
    if (type === "raspa") return <ScratchPanel config={config} set={hist.set} />;
    if (type === "locket") return <LocketPanel config={config} set={hist.set} upload={upload} />;
    return <CountdownPanel config={config} set={hist.set} />;
  }, [type, config, hist.set, upload]);

  if (loadError) {
    return <div className="mx-auto max-w-lg px-6 py-24 text-center"><p className="font-serif text-2xl">{loadError}</p><Link href="/mis-widgets" className="btn-primary mt-6">Ir a Mis widgets</Link></div>;
  }

  return (
    <div className="flex min-h-[calc(100vh-4rem)] flex-col lg:h-[calc(100vh-4rem)] lg:flex-row">
      {/* Panel izquierdo */}
      <aside className={`border-rosa-200/60 bg-rosa-50/60 lg:w-[380px] lg:shrink-0 lg:overflow-y-auto lg:border-r ${panelOpen ? "" : "hidden lg:block"}`}>
        <div className="sticky top-0 z-10 space-y-3 border-b border-rosa-200/60 bg-rosa-50/95 p-4 backdrop-blur">
          <div className="flex items-center justify-between">
            <span className="rounded-full bg-white px-3 py-1 text-[11px] font-medium uppercase tracking-widest text-palo shadow-sm">{WIDGET_LABELS[type]}</span>
            <span className="text-[11px] text-borgona/60">{busy ? "Guardando…" : dirty ? "Cambios sin guardar" : record ? "Guardado" : "Nuevo"}</span>
          </div>
          <input value={name} maxLength={120} onChange={(e) => setName(e.target.value)} aria-label="Nombre del widget"
            className="w-full rounded-xl border border-rosa-200 bg-white px-3 py-2 font-serif text-lg font-semibold text-borgona outline-none focus:border-palo" />
          <div className="flex flex-wrap items-center gap-1">
            <button className="btn-ghost" onClick={hist.undo} disabled={!hist.canUndo} title="Deshacer (Ctrl+Z)"><IconUndo /> <span className="text-xs">Deshacer</span></button>
            <button className="btn-ghost" onClick={hist.redo} disabled={!hist.canRedo} title="Rehacer (Ctrl+Shift+Z)"><IconRedo /> <span className="text-xs">Rehacer</span></button>
            <button className="btn-ghost" onClick={() => hist.set(structuredClone(DEFAULTS[type]))} title="Restaurar configuración predeterminada"><IconReset /> <span className="text-xs">Restaurar</span></button>
          </div>
        </div>
        <div className="p-4">{panel}</div>
      </aside>

      {/* Vista previa */}
      <section className="flex min-w-0 flex-1 flex-col">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-rosa-200/60 bg-white/80 px-4 py-3">
          <div className="flex items-center gap-1 rounded-full bg-rosa-50 p-1">
            <button className={`btn-ghost !py-1.5 ${device === "desktop" ? "bg-white shadow-sm" : ""}`} onClick={() => setDevice("desktop")} aria-pressed={device === "desktop"}><IconDesktop /> <span className="text-xs">Escritorio</span></button>
            <button className={`btn-ghost !py-1.5 ${device === "mobile" ? "bg-white shadow-sm" : ""}`} onClick={() => setDevice("mobile")} aria-pressed={device === "mobile"}><IconMobile /> <span className="text-xs">Móvil</span></button>
            <button className="btn-ghost !py-1.5 lg:hidden" onClick={() => setPanelOpen(!panelOpen)}>{panelOpen ? "Ocultar panel" : "Personalizar"}</button>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            {type === "raspa" && <>
              <button className="btn-secondary !py-1.5 text-xs" onClick={() => setResetKey((k) => k + 1)}>Reiniciar raspado</button>
              <button className="btn-secondary !py-1.5 text-xs" onClick={() => setRevealKey((k) => k + 1)}>Mostrar fecha descubierta</button>
            </>}
            {type === "locket" && <button className="btn-secondary !py-1.5 text-xs" onClick={() => setLocketOpen((o) => !o)}>{locketOpen ? "Cerrar medallón" : "Abrir medallón"}</button>}
          </div>
        </div>

        <div className="checker flex flex-1 items-center justify-center overflow-auto p-4 sm:p-8">
          <div className={device === "mobile" ? "w-[390px] max-w-full rounded-[44px] border-[10px] border-borgona/85 bg-white p-2 shadow-card" : "w-full max-w-[1000px]"}>
            <div className={device === "mobile" ? "min-h-[520px] overflow-hidden rounded-[32px] checker flex items-center" : ""}>
              <FitBox mode="width" maxScale={device === "mobile" ? 1 : 1.25}>
                <WidgetRenderer type={type} config={config} controls={{ resetKey, revealKey, forceOpen: locketOpen }} />
              </FitBox>
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-rosa-200/60 bg-white/90 px-4 py-3">
          <div className="flex flex-wrap items-center gap-2">
            <button className="btn-primary" onClick={onSave} disabled={busy}><IconSave /> Guardar widget</button>
            <button className="btn-secondary" onClick={onSaveAsNew} disabled={busy}><IconSparkle /> Guardar como nuevo</button>
            <button className="btn-secondary" onClick={onDuplicate} disabled={busy}><IconCopy /> Duplicar</button>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            {record && (
              <button className="btn-ghost text-xs" onClick={onTogglePublish}>
                <span className={`h-2 w-2 rounded-full ${record.is_published ? "bg-green-500" : "bg-rosa-300"}`} />
                {record.is_published ? "Publicado" : "Borrador"}
              </button>
            )}
            <button className="btn-secondary" onClick={onPreview} disabled={busy}><IconEye /> Vista previa pública</button>
            <button className="btn-primary !bg-palo hover:!bg-borgona" onClick={onCopyCanva} disabled={busy}><IconLink /> COPIAR ENLACE PARA CANVA</button>
          </div>
        </div>
        {needLogin && (
          <div className="bg-rosa-100 px-4 py-2 text-center text-xs text-borgona">
            Puedes personalizar sin cuenta. Para guardar, publicar y subir fotos, <button className="font-semibold underline" onClick={goLogin}>inicia sesión o crea tu cuenta gratis</button>; tu diseño se conserva.
          </div>
        )}
      </section>
      {toast.node}
    </div>
  );
}
