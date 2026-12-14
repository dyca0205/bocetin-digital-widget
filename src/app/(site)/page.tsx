import Link from "next/link";
import WidgetCard from "@/components/WidgetCard";
import { WIDGET_TYPES } from "@/widgets/registry";

export default function HomePage() {
  return (
    <div>
      <section className="relative overflow-hidden">
        <div className="pointer-events-none absolute -left-24 -top-24 h-80 w-80 rounded-full bg-empolvado/40 blur-3xl" />
        <div className="pointer-events-none absolute -right-20 top-10 h-72 w-72 rounded-full bg-bebe blur-3xl" />
        <div className="relative mx-auto max-w-4xl px-6 pb-10 pt-16 text-center sm:pt-24">
          <p className="mb-4 text-[11px] font-medium uppercase tracking-[0.45em] text-palo">Widgets interactivos para invitaciones</p>
          <h1 className="font-serif text-5xl font-semibold leading-[1.05] text-borgona sm:text-6xl">Detalles que se tocan,<br /><em className="font-normal text-palo">momentos que se recuerdan</em></h1>
          <p className="mx-auto mt-6 max-w-xl text-base leading-relaxed text-borgona/75">Personaliza tu widget, publícalo con un enlace único y pégalo en tu invitación digital de Canva.</p>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <Link href="/widgets" className="btn-primary">Explorar widgets</Link>
            <Link href="/ayuda-canva" className="btn-secondary">¿Cómo se usa en Canva?</Link>
          </div>
        </div>
      </section>
      <section className="mx-auto grid max-w-7xl gap-8 px-6 pb-24 md:grid-cols-2 lg:grid-cols-3">
        {WIDGET_TYPES.map((t, i) => <WidgetCard key={t} type={t} index={i} />)}
      </section>
      <section className="mx-auto max-w-5xl px-6 pb-24">
        <div className="grid gap-6 rounded-[2rem] bg-white p-8 shadow-card sm:grid-cols-3">
          {[
            ["1", "Personaliza", "Colores, tipografías, fotos y textos con vista previa en tiempo real."],
            ["2", "Publica", "Cada widget obtiene su propia dirección /w/… permanente."],
            ["3", "Incrusta en Canva", "Copia el enlace y pégalo en Canva con la app Embed."],
          ].map(([n, t, d]) => (
            <div key={n} className="text-center">
              <span className="mx-auto mb-3 flex h-10 w-10 items-center justify-center rounded-full bg-rosa-100 font-serif text-xl text-borgona">{n}</span>
              <h4 className="font-serif text-xl font-semibold">{t}</h4>
              <p className="mt-1 text-sm text-borgona/70">{d}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
