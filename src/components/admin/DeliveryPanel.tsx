"use client";
import { useCallback, useEffect, useState } from "react";
import { copyText } from "@/lib/clipboard";
import { MAX_FILE_MB, type DeliveryFile, type SiteStore } from "@/lib/siteStore";

const LINK_DAYS = 7;
const size = (b: number) => (b > 1048576 ? `${(b / 1048576).toFixed(1)} MB` : `${Math.max(1, Math.round(b / 1024))} KB`);

/** Archivos privados de un producto ya guardado. */
export default function DeliveryPanel({ id, store, notify }: { id: string; store: SiteStore; notify: (t: string, k?: "ok" | "error") => void }) {
  const [files, setFiles] = useState<DeliveryFile[] | null>(null);
  const [busy, setBusy] = useState("");
  const [confirm, setConfirm] = useState("");
  const [link, setLink] = useState("");
  const load = useCallback(async () => {
    try { setFiles(await store.listFiles(id)); } catch (e: any) { setFiles([]); notify(e.message, "error"); }
  }, [id, store, notify]);
  useEffect(() => { void load(); }, [load]);

  if (store.mode === "local") return <p className="rounded-2xl bg-rosa-100 p-4 text-sm">Aquí subirás tus PDF y archivos. Se activa al conectar Supabase.</p>;

  const upload = async (list: File[]) => {
    try {
      for (const f of list) { setBusy(`Subiendo ${f.name}…`); await store.uploadFile(id, f); }
      notify(list.length > 1 ? "Archivos subidos" : "Archivo subido");
    } catch (e: any) { notify(e.message, "error"); }
    finally { setBusy(""); await load(); }
  };
  return (
    <div className="space-y-3">
      {files === null ? <p className="text-sm">Cargando archivos…</p> : files.length === 0 ? <p className="text-sm">Este producto todavía no tiene archivos.</p> : (
        <ul className="divide-y divide-rosa-200 rounded-2xl border border-rosa-200">
          {files.map((f) => (
            <li key={f.name} className="flex flex-wrap items-center gap-2 px-4 py-2.5 text-sm">
              <span className="min-w-0 flex-1 break-all">{f.name} <span className="whitespace-nowrap text-borgona/80">({size(f.size)})</span></span>
              <button type="button" className="btn-secondary" onClick={async () => {
                try {
                  const u = await store.fileLink(id, f.name, LINK_DAYS);
                  if (await copyText(u)) { setLink(""); notify(`Enlace copiado. Funciona ${LINK_DAYS} días.`); } else setLink(u);
                } catch (e: any) { notify(e.message, "error"); }
              }}>Copiar enlace</button>
              {confirm === f.name ? (
                <button type="button" className="rounded-full bg-red-700 px-3 py-2 text-white" onClick={async () => {
                  setConfirm("");
                  try { await store.removeFile(id, f.name); notify("Archivo eliminado"); } catch (e: any) { notify(e.message, "error"); }
                  await load();
                }}>Sí, eliminar</button>
              ) : <button type="button" className="btn-ghost" onClick={() => setConfirm(f.name)}>Eliminar</button>}
            </li>
          ))}
        </ul>
      )}
      {link && <input readOnly value={link} aria-label="Enlace de descarga" className="campo w-full text-sm" onFocus={(e) => e.target.select()} />}
      <label className="btn-secondary cursor-pointer focus-within:outline-2 focus-within:outline-borgona">
        {busy || "Subir archivos"}
        <input type="file" multiple className="sr-only" disabled={Boolean(busy)} onChange={(e) => { const l = [...(e.target.files || [])]; e.target.value = ""; if (l.length) void upload(l); }} />
      </label>
      <p className="text-sm text-borgona/80">Hasta {MAX_FILE_MB} MB por archivo. Son privados: solo los abre quien reciba un enlace tuyo, y cada enlace vence a los {LINK_DAYS} días.</p>
    </div>
  );
}
