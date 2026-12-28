"use client";
import Link from "next/link";
import WidgetCard from "@/components/WidgetCard";
import { isCourse, safeUrl, whatsappUrl } from "@/lib/site";
import { WIDGET_TYPES } from "@/widgets/registry";
import ProductCard from "./ProductCard";
import { useSite } from "./SiteProvider";

export default function HomeView() {
  const { settings: s, products: all } = useSite();
  const products = all.filter((p) => !isCourse(p));
  const courses = all.filter(isCourse);
  const covers = products.filter((p) => p.image_url).slice(0, 3);
  const wa = whatsappUrl(s.whatsapp, "Hola Bocetin Digital, quiero más información.");
  const tiktok = safeUrl(s.tiktok_url);
  return (
    <div>
      <section className="overflow-hidden bg-bebe">
        <div className="mx-auto grid max-w-7xl items-center gap-10 px-6 py-12 lg:grid-cols-[1.05fr_1fr] lg:py-20">
          <div>
            <h1 className="font-serif text-5xl font-semibold leading-[1.02] text-borgona sm:text-6xl xl:text-7xl">{s.hero_title}</h1>
            <p className="mt-5 max-w-lg text-lg leading-relaxed text-borgona">{s.hero_subtitle}</p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href="/productos" className="btn-primary !px-7 !py-3 !text-base">Ver productos</Link>
              <Link href="/widgets" className="btn-secondary !px-6 !py-3 !text-base">Crear un widget</Link>
            </div>
          </div>
          {covers.length > 0 && (
            <div className="relative mx-auto aspect-[5/4] w-full max-w-xl" aria-hidden="true">
              {covers.map((p, i) => (
                <img key={p.id} src={p.image_url} alt="" width={800} height={800}
                  className={`absolute w-[56%] rounded-3xl border-4 border-white object-cover shadow-card ${["left-[22%] top-[14%] z-10", "left-0 top-0 -rotate-6", "right-0 bottom-0 rotate-6"][i]}`} />
              ))}
            </div>
          )}
        </div>
      </section>

      {products.length > 0 && (
        <section className="mx-auto max-w-7xl px-6 py-16 sm:py-20">
          <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
            <h2 className="font-serif text-4xl font-semibold sm:text-5xl">Productos digitales</h2>
            {products.length > 8 && <Link href="/productos" className="font-medium underline underline-offset-4">Ver los {products.length} productos</Link>}
          </div>
          <div className="grid grid-cols-2 gap-4 sm:gap-6 lg:grid-cols-4">
            {products.slice(0, 8).map((p) => <ProductCard key={p.id} product={p} />)}
          </div>
        </section>
      )}

      {courses.length > 0 && (
        <section className="mx-auto max-w-7xl px-6 pb-16 sm:pb-20">
          <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
            <h2 className="font-serif text-4xl font-semibold sm:text-5xl">Cursos</h2>
            {courses.length > 4 && <Link href="/cursos" className="font-medium underline underline-offset-4">Ver los {courses.length} cursos</Link>}
          </div>
          <div className="grid grid-cols-2 gap-4 sm:gap-6 lg:grid-cols-4">{courses.slice(0, 4).map((p) => <ProductCard key={p.id} product={p} />)}</div>
        </section>
      )}

      <section className="bg-white py-16 sm:py-20">
        <div className="mx-auto max-w-7xl px-6">
          <h2 className="font-serif text-4xl font-semibold sm:text-5xl">Cómo comprar</h2>
          <ol className="mt-8 grid gap-8 sm:grid-cols-3">
            {[
              ["Elige tu producto", "Mira qué incluye cada kit y escoge el que necesitas."],
              ["Haz tu pedido", "Paga con el medio que prefieras o escríbenos por WhatsApp."],
              ["Recibe y personaliza", "Te enviamos tu acceso y editas todo en Canva, desde el celular o la computadora."],
            ].map(([t, d], i) => (
              <li key={t} className="border-t-2 border-marca pt-5">
                <h3 className="font-serif text-2xl font-semibold">{i + 1}. {t}</h3>
                <p className="mt-2 leading-relaxed text-borgona/85">{d}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-6 py-16 sm:py-20">
        <h2 className="font-serif text-4xl font-semibold sm:text-5xl">Widgets para tus invitaciones</h2>
        <p className="mt-3 max-w-2xl leading-relaxed text-borgona/85">Raspa, abre y cuenta los días: pruébalos aquí mismo. Con tu contraseña personalizas el tuyo con tus fechas, colores y fotos.</p>
        <div className="mt-8 grid gap-8 md:grid-cols-2 lg:grid-cols-3">
          {WIDGET_TYPES.map((t) => <WidgetCard key={t} type={t} />)}
        </div>
      </section>

      <section id="contacto" className="scroll-mt-20 bg-borgona text-white">
        <div className="mx-auto grid max-w-7xl gap-8 px-6 py-16 lg:grid-cols-[1.4fr_1fr] lg:items-center">
          <div>
            <h2 className="font-serif text-4xl font-semibold sm:text-5xl">Hablemos de tu evento</h2>
            <p className="mt-4 max-w-2xl leading-relaxed">{s.about}</p>
          </div>
          <div className="flex flex-wrap gap-3 lg:justify-end">
            {wa && <a href={wa} target="_blank" rel="noopener noreferrer" className="btn-secondary !px-6 !py-3 !text-base">Escribir por WhatsApp</a>}
            {tiktok && <a href={tiktok} target="_blank" rel="noopener noreferrer" className="inline-flex items-center rounded-full border border-white/60 px-6 py-3 font-medium transition hover:bg-white/10">Ver TikTok</a>}
          </div>
        </div>
      </section>
    </div>
  );
}
