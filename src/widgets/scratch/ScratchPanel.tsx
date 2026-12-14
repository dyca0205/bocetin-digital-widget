"use client";
import { ColorField, Field, Section, Segmented, Select, Slider, TextInput, TextStyleFields, Toggle } from "@/components/controls";
import { LANGS } from "@/lib/i18n";
import { METALS, getMetalStops } from "@/lib/metals";
import type { ScratchConfig, Texture } from "./config";

type Set = (fn: (c: ScratchConfig) => ScratchConfig) => void;

const TEXTURES: { value: Texture; label: string }[] = [
  { value: "cepillado", label: "Cepillado" },
  { value: "pulido", label: "Pulido espejo" },
  { value: "satinado", label: "Satinado" },
  { value: "martillado", label: "Martillado" },
  { value: "brillos", label: "Brillos" },
  { value: "foil", label: "Foil arrugado" },
];

export default function ScratchPanel({ config: c, set }: { config: ScratchConfig; set: Set }) {
  const up = (p: Partial<ScratchConfig>) => set((x) => ({ ...x, ...p }));
  return (
    <div className="space-y-3">
      <Section title="Fecha" defaultOpen>
        <Field label="Fecha del evento">
          <input type="date" value={c.date} onChange={(e) => e.target.value && up({ date: e.target.value })}
            className="w-full rounded-xl border border-rosa-200 px-3 py-2 text-sm text-borgona outline-none focus:border-palo" />
        </Field>
        <Select label="Formato del día" value={c.dayFormat} onChange={(dayFormat) => up({ dayFormat })} options={[{ value: "dd", label: "Dos dígitos (07)" }, { value: "d", label: "Sin cero (7)" }]} />
        <Select label="Formato del mes" value={c.monthFormat} onChange={(monthFormat) => up({ monthFormat })}
          options={[{ value: "long", label: "Nombre completo (JUNIO)" }, { value: "short", label: "Abreviado (JUN)" }, { value: "number", label: "Número (06)" }, { value: "roman", label: "Romano (VI)" }]} />
        <Select label="Formato del año" value={c.yearFormat} onChange={(yearFormat) => up({ yearFormat })} options={[{ value: "yyyy", label: "Cuatro dígitos (2027)" }, { value: "yy", label: "Dos dígitos (27)" }]} />
        <Select label="Mayúsculas del mes" value={c.monthCase} onChange={(monthCase) => up({ monthCase })} options={[{ value: "upper", label: "MAYÚSCULAS" }, { value: "capital", label: "Capitalizado" }, { value: "lower", label: "minúsculas" }]} />
        <Select label="Idioma del mes" value={c.lang} onChange={(lang) => up({ lang })} options={LANGS} />
      </Section>

      <Section title="Texto de la fecha">
        <TextStyleFields value={c.dateText} onChange={(dateText) => up({ dateText })} minSize={10} maxSize={60} />
      </Section>

      <Section title="Título">
        <TextStyleFields value={c.title} onChange={(title) => up({ title })} withText withShow maxSize={100} />
      </Section>
      <Section title="Subtítulo">
        <TextStyleFields value={c.subtitle} onChange={(subtitle) => up({ subtitle })} withText withShow maxSize={60} />
      </Section>
      <Section title="Texto de instrucciones">
        <TextStyleFields value={c.hint} onChange={(hint) => up({ hint })} withText withShow maxSize={40} />
      </Section>

      <Section title="Acabado metálico" defaultOpen>
        <div className="grid grid-cols-4 gap-2">
          {METALS.map((m) => (
            <button key={m.key} type="button" onClick={() => up({ metal: m.key })} title={m.label}
              className={`flex flex-col items-center gap-1 rounded-xl p-1.5 text-[10px] leading-tight transition ${c.metal === m.key ? "bg-rosa-100 ring-2 ring-palo" : "hover:bg-rosa-50"}`}>
              <span className="h-8 w-8 rounded-full shadow-inner" style={{ background: `linear-gradient(135deg, ${m.stops[3]}, ${m.stops[2]} 40%, ${m.stops[4]} 50%, ${m.stops[1]} 65%, ${m.stops[0]})` }} />
              <span className="text-center text-borgona/80">{m.label}</span>
            </button>
          ))}
          <button type="button" onClick={() => up({ metal: "personalizado" })}
            className={`col-span-4 flex items-center gap-2 rounded-xl p-2 text-xs ${c.metal === "personalizado" ? "bg-rosa-100 ring-2 ring-palo" : "hover:bg-rosa-50"}`}>
            {(() => { const s = getMetalStops("personalizado", c.customMetal); return <span className="h-6 w-6 rounded-full" style={{ background: `linear-gradient(135deg, ${s[3]}, ${s[2]} 40%, ${s[4]} 50%, ${s[1]} 65%, ${s[0]})` }} />; })()}
            Color metálico personalizado
          </button>
        </div>
        {c.metal === "personalizado" && <ColorField label="Color metálico" value={c.customMetal} onChange={(customMetal) => up({ customMetal })} />}
        <Select label="Textura metálica" value={c.texture} onChange={(texture) => up({ texture })} options={TEXTURES} />
      </Section>

      <Section title="Corazones">
        <Slider label="Tamaño de los corazones" value={c.heartSize} min={60} max={260} onChange={(heartSize) => up({ heartSize })} />
        <Slider label="Separación" value={c.gap} min={0} max={80} onChange={(gap) => up({ gap })} />
        <ColorField label="Color interior" value={c.innerColor} onChange={(innerColor) => up({ innerColor })} />
        <ColorField label="Color de contorno" value={c.strokeColor} onChange={(strokeColor) => up({ strokeColor })} />
        <Slider label="Grosor de contorno" value={c.strokeWidth} min={0} max={8} step={0.5} onChange={(strokeWidth) => up({ strokeWidth })} />
      </Section>

      <Section title="Raspado">
        <Slider label="Tamaño del pincel" value={c.brushSize} min={6} max={70} onChange={(brushSize) => up({ brushSize })} />
        <Slider label="Descubrir automáticamente al" value={c.autoReveal} min={0} max={95} unit="%" onChange={(autoReveal) => up({ autoReveal })} />
        <p className="text-[11px] text-borgona/60">Con 0 % el corazón solo se descubre raspando por completo.</p>
      </Section>

      <Section title="Decoración y fondo">
        <Toggle label="Pequeño corazón decorativo" checked={c.decorHeart} onChange={(decorHeart) => up({ decorHeart })} />
        {c.decorHeart && <>
          <ColorField label="Color del corazón decorativo" value={c.decorColor} onChange={(decorColor) => up({ decorColor })} />
          <Slider label="Tamaño del corazón decorativo" value={c.decorSize} min={8} max={48} onChange={(decorSize) => up({ decorSize })} />
        </>}
        <Toggle label="Fondo transparente" checked={c.transparentBg} onChange={(transparentBg) => up({ transparentBg })} />
        {!c.transparentBg && <ColorField label="Color de fondo" value={c.bgColor} onChange={(bgColor) => up({ bgColor })} />}
        <Slider label="Espaciado entre bloques" value={c.blockSpacing} min={0} max={60} onChange={(blockSpacing) => up({ blockSpacing })} />
        <Slider label="Margen interior" value={c.padding} min={0} max={80} onChange={(padding) => up({ padding })} />
      </Section>
    </div>
  );
}
