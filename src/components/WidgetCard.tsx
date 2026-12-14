"use client";
import Link from "next/link";
import { WIDGET_DESCRIPTIONS, WIDGET_LABELS, type WidgetType } from "@/lib/types";
import WidgetRenderer from "@/widgets/WidgetRenderer";
import { DEFAULTS } from "@/widgets/registry";
import { FitBox } from "@/widgets/shared";

const FEATURES: Record<WidgetType, string[]> = {
  raspa: ["Raspado real con el dedo o el mouse", "12 acabados metálicos", "Fecha en 5 idiomas"],
  locket: ["Medallón 3D con bisagra", "Dos fotografías editables", "Inscripción grabada"],
  countdown: ["Se actualiza cada segundo", "10 estilos", "Zona horaria del evento"],
};

export default function WidgetCard({ type, index }: { type: WidgetType; index: number }) {
  const cfg = { ...DEFAULTS[type], transparentBg: true };
  return (
    <article className="card group flex flex-col overflow-hidden transition duration-300 hover:-translate-y-1">
      <div className="relative h-[290px] bg-gradient-to-b from-rosa-100 to-white">
        <span className="absolute left-4 top-4 z-10 rounded-full bg-white/90 px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.25em] text-palo shadow-sm">0{index + 1}</span>
        <FitBox mode="contain" maxScale={1} className="!h-full">
          <WidgetRenderer type={type} config={cfg} />
        </FitBox>
      </div>
      <div className="flex flex-1 flex-col gap-3 p-6">
        <h3 className="font-serif text-3xl font-semibold text-borgona">{WIDGET_LABELS[type]}</h3>
        <p className="text-sm leading-relaxed text-borgona/75">{WIDGET_DESCRIPTIONS[type]}</p>
        <ul className="space-y-1 text-xs text-borgona/70">
          {FEATURES[type].map((f) => <li key={f} className="flex items-center gap-2"><span className="h-1.5 w-1.5 rounded-full bg-palo" />{f}</li>)}
        </ul>
        <Link href={`/editor?tipo=${type}`} className="btn-primary mt-auto w-full tracking-[0.2em]">PERSONALIZAR</Link>
      </div>
    </article>
  );
}
