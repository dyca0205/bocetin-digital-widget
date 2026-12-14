"use client";
import { useMemo } from "react";
import { ColorField, Field, Section, Segmented, Select, Slider, TextInput, TextStyleFields, Toggle } from "@/components/controls";
import { LANGS } from "@/lib/i18n";
import { METALS } from "@/lib/metals";
import { COMMON_TIMEZONES, COUNTDOWN_STYLES, STYLE_PRESETS, type CountdownConfig, type CountdownStyle, type UnitKey } from "./config";

type Set = (fn: (c: CountdownConfig) => CountdownConfig) => void;

const UNIT_NAMES: Record<UnitKey, string> = { days: "Días", hours: "Horas", minutes: "Minutos", seconds: "Segundos" };

export default function CountdownPanel({ config: c, set }: { config: CountdownConfig; set: Set }) {
  const up = (p: Partial<CountdownConfig>) => set((x) => ({ ...x, ...p }));
  const zones = useMemo(() => {
    let all: string[] = [];
    try { all = (Intl as any).supportedValuesOf?.("timeZone") || []; } catch {}
    const rest = all.filter((z) => !COMMON_TIMEZONES.includes(z));
    return [...COMMON_TIMEZONES, ...rest].map((z) => ({ value: z, label: z.replace(/_/g, " ") }));
  }, []);
  const applyStyle = (style: CountdownStyle) => set((x) => {
    const { numbersPatch, labelsPatch, ...rest } = STYLE_PRESETS[style];
    return { ...x, ...rest, style, numbers: { ...x.numbers, ...numbersPatch }, labels: { ...x.labels, ...labelsPatch } };
  });
  return (
    <div className="space-y-3">
      <Section title="Estilo" defaultOpen>
        <div className="grid grid-cols-2 gap-2">
          {COUNTDOWN_STYLES.map((s) => (
            <button key={s.value} type="button" onClick={() => applyStyle(s.value)}
              className={`rounded-xl border px-2 py-2 text-xs transition ${c.style === s.value ? "border-palo bg-rosa-100 font-semibold text-borgona" : "border-rosa-200 text-borgona/75 hover:bg-rosa-50"}`}>{s.label}</button>
          ))}
        </div>
        <Segmented label="Distribución" value={c.layout} onChange={(layout) => up({ layout })} options={[{ value: "horizontal", label: "Horizontal" }, { value: "vertical", label: "Vertical" }]} />
      </Section>

      <Section title="Fecha, hora y zona horaria" defaultOpen>
        <div className="grid grid-cols-2 gap-2">
          <Field label="Fecha"><input type="date" value={c.date} onChange={(e) => e.target.value && up({ date: e.target.value })} className="w-full rounded-xl border border-rosa-200 px-2 py-2 text-sm text-borgona outline-none focus:border-palo" /></Field>
          <Field label="Hora"><input type="time" value={c.time} onChange={(e) => e.target.value && up({ time: e.target.value })} className="w-full rounded-xl border border-rosa-200 px-2 py-2 text-sm text-borgona outline-none focus:border-palo" /></Field>
        </div>
        <Select label="Zona horaria del evento" value={c.timeZone} onChange={(timeZone) => up({ timeZone })} options={zones} />
        <Select label="Idioma" value={c.lang} onChange={(lang) => up({ lang })} options={LANGS} />
      </Section>

      <Section title="Unidades visibles">
        {(Object.keys(UNIT_NAMES) as UnitKey[]).map((u) => (
          <Toggle key={u} label={UNIT_NAMES[u]} checked={c.units[u]} onChange={(v) => {
            const units = { ...c.units, [u]: v };
            if (!Object.values(units).some(Boolean)) return;
            up({ units });
          }} />
        ))}
        <Toggle label="Separadores entre unidades" checked={c.separators} onChange={(separators) => up({ separators })} />
      </Section>

      <Section title="Título"><TextStyleFields value={c.title} onChange={(title) => up({ title })} withText withShow maxSize={100} /></Section>
      <Section title="Subtítulo"><TextStyleFields value={c.subtitle} onChange={(subtitle) => up({ subtitle })} withText withShow maxSize={60} /></Section>
      <Section title="Mensaje al finalizar"><TextStyleFields value={c.endMessage} onChange={(endMessage) => up({ endMessage })} withText maxSize={100} /></Section>
      <Section title="Números"><TextStyleFields value={c.numbers} onChange={(numbers) => up({ numbers })} minSize={14} maxSize={120} /></Section>
      <Section title="Etiquetas">
        <TextStyleFields value={c.labels} onChange={(labels) => up({ labels })} minSize={8} maxSize={40} />
        <Toggle label="Etiquetas en mayúsculas" checked={c.labels.uppercase} onChange={(uppercase) => up({ labels: { ...c.labels, uppercase } })} />
      </Section>

      <Section title="Colores y bordes">
        <ColorField label="Color de recuadro" value={c.boxColor} onChange={(boxColor) => up({ boxColor })} />
        <ColorField label="Color de acento" value={c.accentColor} onChange={(accentColor) => up({ accentColor })} />
        <ColorField label="Color de borde" value={c.borderColor} onChange={(borderColor) => up({ borderColor })} />
        <Slider label="Grosor de borde" value={c.borderWidth} min={0} max={10} onChange={(borderWidth) => up({ borderWidth })} />
        <Slider label="Redondeo" value={c.radius} min={0} max={60} onChange={(radius) => up({ radius })} />
        {c.style === "metalico" && (
          <>
            <Select label="Metal" value={c.metal} onChange={(metal) => up({ metal })} options={[...METALS.map((m) => ({ value: m.key, label: m.label })), { value: "personalizado", label: "Personalizado" }]} />
            {c.metal === "personalizado" && <ColorField label="Color metálico" value={c.customMetal} onChange={(customMetal) => up({ customMetal })} />}
          </>
        )}
      </Section>

      <Section title="Tamaños y separación">
        <Slider label="Tamaño de cada unidad" value={c.boxSize} min={50} max={200} onChange={(boxSize) => up({ boxSize })} />
        <Slider label="Separación" value={c.gap} min={0} max={60} onChange={(gap) => up({ gap })} />
        <Slider label="Espaciado entre bloques" value={c.blockSpacing} min={0} max={60} onChange={(blockSpacing) => up({ blockSpacing })} />
        <Slider label="Margen interior" value={c.padding} min={0} max={80} onChange={(padding) => up({ padding })} />
      </Section>

      <Section title="Fondo">
        <Toggle label="Fondo transparente" checked={c.transparentBg} onChange={(transparentBg) => up({ transparentBg })} />
        {!c.transparentBg && <ColorField label="Color de fondo" value={c.bgColor} onChange={(bgColor) => up({ bgColor })} />}
      </Section>
    </div>
  );
}
