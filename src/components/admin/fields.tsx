"use client";
import { useId, useState, type ReactNode } from "react";

export function Field({ label, hint, value, onChange, type = "text", rows, placeholder, required }: {
  label: string; hint?: ReactNode; value: string; onChange: (v: string) => void; type?: string; rows?: number; placeholder?: string; required?: boolean;
}) {
  const id = useId();
  const common = { id, value, placeholder, required, "aria-describedby": hint ? `${id}-h` : undefined, className: "campo w-full" };
  return (
    <div>
      <label htmlFor={id} className="mb-1.5 block text-sm font-medium">{label}</label>
      {rows ? <textarea {...common} rows={rows} onChange={(e) => onChange(e.target.value)} /> : <input {...common} type={type} step={type === "number" ? "0.01" : undefined} min={type === "number" ? 0 : undefined} onChange={(e) => onChange(e.target.value)} />}
      {hint && <p id={`${id}-h`} className="mt-1.5 text-sm text-borgona/80">{hint}</p>}
    </div>
  );
}

export function ImageField({ label, value, onChange, upload, onError }: {
  label: string; value: string; onChange: (url: string) => void; upload: (f: File) => Promise<string>; onError: (m: string) => void;
}) {
  const [busy, setBusy] = useState(false);
  return (
    <div>
      <p className="mb-1.5 text-sm font-medium">{label}</p>
      <div className="flex items-center gap-4">
        <div className="h-28 w-28 shrink-0 overflow-hidden rounded-2xl bg-rosa-100">{value && <img src={value} alt="" className="h-full w-full object-cover" />}</div>
        <div className="flex flex-wrap gap-2">
          <label className="btn-secondary cursor-pointer focus-within:outline-2 focus-within:outline-borgona">
            {busy ? "Subiendo…" : value ? "Cambiar foto" : "Subir foto"}
            <input type="file" accept="image/jpeg,image/png,image/webp" className="sr-only" disabled={busy} onChange={async (e) => {
              const f = e.target.files?.[0]; e.target.value = "";
              if (!f) return;
              setBusy(true);
              try { onChange(await upload(f)); } catch (er: any) { onError(er.message); } finally { setBusy(false); }
            }} />
          </label>
          {value && <button type="button" className="btn-ghost" onClick={() => onChange("")}>Quitar</button>}
        </div>
      </div>
    </div>
  );
}
