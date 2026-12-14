"use client";
import { ColorField, Field, FontSelect, ImageField, Section, Segmented, Select, Slider, TextInput, TextStyleFields, Toggle } from "@/components/controls";
import { LOCKET_METALS, type EngraveStyle, type LocketConfig, type PhotoSettings } from "./config";

type Set = (fn: (c: LocketConfig) => LocketConfig) => void;

function PhotoFields({ label, value, onChange, upload }: { label: string; value: PhotoSettings; onChange: (p: PhotoSettings) => void; upload: (f: File) => Promise<string> }) {
  const set = (p: Partial<PhotoSettings>) => onChange({ ...value, ...p });
  return (
    <div className="space-y-3">
      <ImageField label={label} value={value.url} onUpload={async (f) => set({ url: await upload(f), zoom: 1, x: 0, y: 0, rotation: 0 })} onClear={() => set({ url: "" })} />
      <p className="text-[11px] text-borgona/60">Recorte: ajusta zoom y posición para encuadrar la foto dentro del corazón.</p>
      <Slider label="Zoom" value={value.zoom} min={0.5} max={4} step={0.05} unit="×" onChange={(zoom) => set({ zoom })} />
      <Slider label="Posición horizontal" value={value.x} min={-60} max={60} unit="%" onChange={(x) => set({ x })} />
      <Slider label="Posición vertical" value={value.y} min={-60} max={60} unit="%" onChange={(y) => set({ y })} />
      <Slider label="Rotación" value={value.rotation} min={-180} max={180} unit="°" onChange={(rotation) => set({ rotation })} />
      <Slider label="Brillo" value={value.brightness} min={0.4} max={1.8} step={0.02} unit="×" onChange={(brightness) => set({ brightness })} />
      <Slider label="Contraste" value={value.contrast} min={0.4} max={1.8} step={0.02} unit="×" onChange={(contrast) => set({ contrast })} />
      <Toggle label="Blanco y negro" checked={value.grayscale} onChange={(grayscale) => set({ grayscale })} />
    </div>
  );
}

export default function LocketPanel({ config: c, set, upload }: { config: LocketConfig; set: Set; upload: (f: File) => Promise<string> }) {
  const up = (p: Partial<LocketConfig>) => set((x) => ({ ...x, ...p }));
  const ins = c.inscription;
  const upIns = (p: Partial<LocketConfig["inscription"]>) => set((x) => ({ ...x, inscription: { ...x.inscription, ...p } }));
  return (
    <div className="space-y-3">
      <Section title="Acabado del medallón" defaultOpen>
        <div className="grid grid-cols-5 gap-2">
          {LOCKET_METALS.map((m) => (
            <button key={m.value} type="button" onClick={() => up({ metal: m.value })} title={m.label}
              className={`flex flex-col items-center gap-1 rounded-xl p-1.5 text-[10px] leading-tight ${c.metal === m.value ? "bg-rosa-100 ring-2 ring-palo" : "hover:bg-rosa-50"}`}>
              <span className="h-8 w-8 rounded-full shadow-inner" style={{ background: `radial-gradient(circle at 35% 30%, #fff, ${m.value === "personalizado" ? c.customMetal : m.color} 45%, #555 130%)` }} />
              <span className="text-center text-borgona/80">{m.label}</span>
            </button>
          ))}
        </div>
        {c.metal === "personalizado" && <ColorField label="Metal personalizado" value={c.customMetal} onChange={(customMetal) => up({ customMetal })} />}
        <Slider label="Pulido" value={Math.round(c.polish * 100)} min={0} max={100} unit="%" onChange={(v) => up({ polish: v / 100 })} />
      </Section>

      <Section title="Inscripción frontal" defaultOpen>
        <Toggle label="Mostrar inscripción" checked={ins.show} onChange={(show) => upIns({ show })} />
        <Field label="Texto"><TextInput value={ins.text} maxLength={40} onChange={(text) => upIns({ text })} /></Field>
        <FontSelect value={ins.font} onChange={(font) => upIns({ font })} />
        <Select<EngraveStyle> label="Estilo de grabado" value={ins.style} onChange={(style) => upIns({ style })}
          options={[{ value: "grabado", label: "Grabado fino" }, { value: "profundo", label: "Grabado profundo" }, { value: "relieve", label: "En relieve" }, { value: "esmaltado", label: "Esmaltado (relleno de color)" }]} />
        <ColorField label="Color" value={ins.color} onChange={(color) => upIns({ color })} />
        <Slider label="Tamaño" value={ins.size} min={10} max={90} onChange={(size) => upIns({ size })} />
        <Slider label="Posición horizontal" value={ins.x} min={-60} max={60} unit="%" onChange={(x) => upIns({ x })} />
        <Slider label="Posición vertical" value={ins.y} min={-60} max={60} unit="%" onChange={(y) => upIns({ y })} />
        <Slider label="Inclinación" value={ins.rotation} min={-45} max={45} unit="°" onChange={(rotation) => upIns({ rotation })} />
        <Slider label="Espaciado" value={ins.letterSpacing} min={-2} max={20} step={0.5} onChange={(letterSpacing) => upIns({ letterSpacing })} />
        <div className="flex gap-2">
          <button type="button" onClick={() => upIns({ bold: !ins.bold })} className={`h-9 w-9 rounded-xl border text-sm font-bold ${ins.bold ? "border-palo bg-rosa-100" : "border-rosa-200 text-borgona/60"}`}>B</button>
          <button type="button" onClick={() => upIns({ italic: !ins.italic })} className={`h-9 w-9 rounded-xl border font-serif italic ${ins.italic ? "border-palo bg-rosa-100" : "border-rosa-200 text-borgona/60"}`}>I</button>
        </div>
      </Section>

      <Section title="Fotografía izquierda">
        <PhotoFields label="Foto izquierda (tapa)" value={c.photoLeft} onChange={(photoLeft) => up({ photoLeft })} upload={upload} />
      </Section>
      <Section title="Fotografía derecha">
        <PhotoFields label="Foto derecha (base)" value={c.photoRight} onChange={(photoRight) => up({ photoRight })} upload={upload} />
      </Section>

      <Section title="Medallón y animación">
        <Slider label="Tamaño del medallón" value={c.size} min={160} max={520} onChange={(size) => up({ size })} />
        <Slider label="Grosor del marco" value={c.frameThickness} min={6} max={30} unit="%" onChange={(frameThickness) => up({ frameThickness })} />
        <Slider label="Velocidad de apertura y cierre" value={c.speed} min={0.3} max={4} step={0.1} unit="s" onChange={(speed) => up({ speed })} />
        <Slider label="Ángulo de apertura" value={c.openAngle} min={120} max={180} unit="°" onChange={(openAngle) => up({ openAngle })} />
      </Section>

      <Section title="Texto de instrucciones">
        <TextStyleFields value={c.instructions} onChange={(instructions) => up({ instructions })} withText withShow maxSize={40} />
      </Section>

      <Section title="Fondo">
        <Toggle label="Fondo transparente" checked={c.transparentBg} onChange={(transparentBg) => up({ transparentBg })} />
        {!c.transparentBg && <ColorField label="Color de fondo" value={c.bgColor} onChange={(bgColor) => up({ bgColor })} />}
        <Slider label="Margen interior" value={c.padding} min={0} max={80} onChange={(padding) => up({ padding })} />
      </Section>
    </div>
  );
}
