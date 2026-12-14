"use client";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { FONTS, fontStack } from "@/lib/fonts";
import { normalizeHex } from "@/lib/color";
import type { TextStyle } from "@/lib/types";

export function Section({ title, children, defaultOpen = false, icon }: { title: string; children: ReactNode; defaultOpen?: boolean; icon?: ReactNode }) {
  const [open, setOpen] = useState(defaultOpen);
  return (
    <div className="rounded-2xl border border-rosa-200/70 bg-white/90 shadow-soft">
      <button type="button" onClick={() => setOpen(!open)} className="flex w-full items-center justify-between px-4 py-3 text-left">
        <span className="flex items-center gap-2 font-medium text-borgona">{icon}{title}</span>
        <svg width="14" height="14" viewBox="0 0 24 24" className={`text-palo transition ${open ? "rotate-180" : ""}`}><path d="M6 9l6 6 6-6" fill="none" stroke="currentColor" strokeWidth="2" /></svg>
      </button>
      {open && <div className="space-y-3 border-t border-rosa-100 px-4 py-4">{children}</div>}
    </div>
  );
}

export function Field({ label, children, hint }: { label: string; children: ReactNode; hint?: string }) {
  return (
    <label className="block">
      <span className="mb-1 block text-[12px] font-medium uppercase tracking-wider text-palo">{label}</span>
      {children}
      {hint && <span className="mt-1 block text-[11px] text-borgona/60">{hint}</span>}
    </label>
  );
}

export function TextInput({ value, onChange, placeholder, multiline, maxLength = 200 }: { value: string; onChange: (v: string) => void; placeholder?: string; multiline?: boolean; maxLength?: number }) {
  const cls = "w-full rounded-xl border border-rosa-200 bg-white px-3 py-2 text-sm text-borgona outline-none focus:border-palo focus:ring-2 focus:ring-rosa-200";
  return multiline
    ? <textarea className={cls} rows={2} value={value} maxLength={maxLength} placeholder={placeholder} onChange={(e) => onChange(e.target.value)} />
    : <input className={cls} value={value} maxLength={maxLength} placeholder={placeholder} onChange={(e) => onChange(e.target.value)} />;
}

export function Slider({ label, value, onChange, min, max, step = 1, unit = "px" }: { label: string; value: number; onChange: (v: number) => void; min: number; max: number; step?: number; unit?: string }) {
  return (
    <div>
      <div className="mb-1 flex items-center justify-between">
        <span className="text-[12px] font-medium uppercase tracking-wider text-palo">{label}</span>
        <span className="flex items-center gap-1">
          <input type="number" value={value} min={min} max={max} step={step}
            onChange={(e) => { const n = parseFloat(e.target.value); if (!Number.isNaN(n)) onChange(Math.max(min, Math.min(max, n))); }}
            className="w-16 rounded-lg border border-rosa-200 px-2 py-0.5 text-right text-xs text-borgona outline-none focus:border-palo" />
          <span className="text-[11px] text-borgona/60">{unit}</span>
        </span>
      </div>
      <input type="range" min={min} max={max} step={step} value={value} onChange={(e) => onChange(parseFloat(e.target.value))} className="bocetin-range w-full" />
    </div>
  );
}

export function ColorField({ label, value, onChange }: { label: string; value: string; onChange: (v: string) => void }) {
  const [text, setText] = useState(value);
  useEffect(() => setText(value), [value]);
  const valid = normalizeHex(text);
  return (
    <div>
      <span className="mb-1 block text-[12px] font-medium uppercase tracking-wider text-palo">{label}</span>
      <div className="flex items-center gap-2">
        <label className="relative h-9 w-9 shrink-0 cursor-pointer overflow-hidden rounded-xl border border-rosa-200 shadow-inner" style={{ background: value }}>
          <input type="color" value={normalizeHex(value) || "#000000"} onChange={(e) => onChange(e.target.value.toUpperCase())} className="absolute inset-0 cursor-pointer opacity-0" aria-label={`${label}: selector`} />
        </label>
        <input value={text} maxLength={7} aria-label={`${label}: código HEX`}
          onChange={(e) => { setText(e.target.value); const n = normalizeHex(e.target.value); if (n) onChange(n); }}
          onBlur={() => setText(value)}
          className={`w-full rounded-xl border px-3 py-2 font-mono text-sm uppercase text-borgona outline-none ${valid ? "border-rosa-200 focus:border-palo" : "border-red-300"}`} />
      </div>
    </div>
  );
}

export function Select<T extends string>({ label, value, onChange, options }: { label: string; value: T; onChange: (v: T) => void; options: { value: T; label: string }[] }) {
  return (
    <Field label={label}>
      <select value={value} onChange={(e) => onChange(e.target.value as T)}
        className="w-full rounded-xl border border-rosa-200 bg-white px-3 py-2 text-sm text-borgona outline-none focus:border-palo">
        {options.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
      </select>
    </Field>
  );
}

export function FontSelect({ label = "Tipografía", value, onChange }: { label?: string; value: string; onChange: (v: string) => void }) {
  return (
    <Field label={label}>
      <select value={value} onChange={(e) => onChange(e.target.value)} style={{ fontFamily: fontStack(value) }}
        className="w-full rounded-xl border border-rosa-200 bg-white px-3 py-2 text-base text-borgona outline-none focus:border-palo">
        {FONTS.map((f) => <option key={f.family} value={f.family} style={{ fontFamily: fontStack(f.family) }}>{f.label}</option>)}
      </select>
    </Field>
  );
}

export function Toggle({ label, checked, onChange }: { label: string; checked: boolean; onChange: (v: boolean) => void }) {
  return (
    <button type="button" onClick={() => onChange(!checked)} className="flex w-full items-center justify-between py-1 text-left">
      <span className="text-sm text-borgona">{label}</span>
      <span className={`relative h-6 w-11 rounded-full transition ${checked ? "bg-palo" : "bg-rosa-200"}`}>
        <span className={`absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition ${checked ? "left-[22px]" : "left-0.5"}`} />
      </span>
    </button>
  );
}

export function Segmented<T extends string>({ label, value, onChange, options }: { label?: string; value: T; onChange: (v: T) => void; options: { value: T; label: ReactNode }[] }) {
  return (
    <div>
      {label && <span className="mb-1 block text-[12px] font-medium uppercase tracking-wider text-palo">{label}</span>}
      <div className="flex flex-wrap gap-1 rounded-xl bg-rosa-50 p-1">
        {options.map((o) => (
          <button key={o.value} type="button" onClick={() => onChange(o.value)}
            className={`flex-1 rounded-lg px-2 py-1.5 text-xs transition ${value === o.value ? "bg-white font-semibold text-borgona shadow-sm" : "text-borgona/70 hover:text-borgona"}`}>
            {o.label}
          </button>
        ))}
      </div>
    </div>
  );
}

/** Bloque completo para editar un estilo de texto. */
export function TextStyleFields({ value, onChange, minSize = 8, maxSize = 120, withText, withShow }: {
  value: TextStyle & { text?: string; show?: boolean }; onChange: (v: any) => void; minSize?: number; maxSize?: number; withText?: boolean; withShow?: boolean;
}) {
  const set = (p: Partial<typeof value>) => onChange({ ...value, ...p });
  return (
    <div className="space-y-3">
      {withShow && <Toggle label="Mostrar" checked={!!value.show} onChange={(show) => set({ show })} />}
      {withText && <Field label="Texto"><TextInput value={value.text || ""} onChange={(text) => set({ text })} /></Field>}
      <FontSelect value={value.font} onChange={(font) => set({ font })} />
      <Slider label="Tamaño" value={value.size} min={minSize} max={maxSize} onChange={(size) => set({ size })} />
      <ColorField label="Color" value={value.color} onChange={(color) => set({ color })} />
      <div className="flex gap-2">
        <button type="button" onClick={() => set({ bold: !value.bold })} className={`h-9 w-9 rounded-xl border text-sm font-bold ${value.bold ? "border-palo bg-rosa-100 text-borgona" : "border-rosa-200 text-borgona/60"}`} aria-pressed={value.bold} title="Negrita">B</button>
        <button type="button" onClick={() => set({ italic: !value.italic })} className={`h-9 w-9 rounded-xl border font-serif text-sm italic ${value.italic ? "border-palo bg-rosa-100 text-borgona" : "border-rosa-200 text-borgona/60"}`} aria-pressed={value.italic} title="Cursiva">I</button>
        <div className="flex-1"><Slider label="Espaciado" value={value.letterSpacing} min={-2} max={20} step={0.5} onChange={(letterSpacing) => set({ letterSpacing })} /></div>
      </div>
    </div>
  );
}

export function ImageField({ label, value, onUpload, onClear }: { label: string; value: string; onUpload: (f: File) => Promise<void>; onClear: () => void }) {
  const input = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  return (
    <div>
      <span className="mb-1 block text-[12px] font-medium uppercase tracking-wider text-palo">{label}</span>
      <div className="flex items-center gap-3">
        <div className="h-16 w-16 shrink-0 overflow-hidden rounded-2xl border border-rosa-200 bg-rosa-50">
          {value ? <img src={value} alt="" className="h-full w-full object-cover" /> : <div className="flex h-full items-center justify-center text-[10px] text-palo">Sin foto</div>}
        </div>
        <div className="flex flex-col gap-1">
          <button type="button" disabled={busy} onClick={() => input.current?.click()} className="btn-secondary text-xs">{busy ? "Subiendo…" : value ? "Reemplazar foto" : "Subir foto"}</button>
          {value && <button type="button" onClick={onClear} className="text-left text-[11px] text-borgona/60 underline">Quitar</button>}
        </div>
        <input ref={input} type="file" accept="image/jpeg,image/png,image/webp" className="hidden"
          onChange={async (e) => {
            const f = e.target.files?.[0];
            e.target.value = "";
            if (!f) return;
            setBusy(true); setErr("");
            try { await onUpload(f); } catch (er: any) { setErr(er.message || "No se pudo subir."); } finally { setBusy(false); }
          }} />
      </div>
      {err && <p className="mt-1 text-xs text-red-500">{err}</p>}
    </div>
  );
}
