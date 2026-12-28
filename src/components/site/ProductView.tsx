"use client";
import Link from "next/link";
import { KIND_LABELS, isCourse, priceLabel, safeUrl, whatsappUrl } from "@/lib/site";
import ProductCard from "./ProductCard";
import { useSite } from "./SiteProvider";

export default function ProductView({ id }: { id: string }) {
  const { products, settings: s } = useSite();
  const p = products.find((x) => x.id === id);
  if (!p) {
    return (
      <div className="mx-auto max-w-md px-6 py-24 text-center">
        <h1 className="font-serif text-4xl font-semibold">Este producto no está disponible</h1>
        <Link href="/productos" className="btn-primary mt-6">Ver todos los productos</Link>
      </div>
    );
  }
  const price = priceLabel(p);
  const hotmart = safeUrl(p.hotmart_url), paypal = safeUrl(p.paypal_url), video = safeUrl(p.video_url);
  const yape = Boolean(s.yape_number || s.yape_qr_url);
  const order = whatsappUrl(s.whatsapp, `Hola Bocetin Digital, quiero comprar: ${p.name}.`);
  const receipt = whatsappUrl(s.whatsapp, `Hola Bocetin Digital, pagué con Yape: ${p.name}. Te envío mi comprobante.`);
  const direct = Boolean(hotmart || paypal);
  const course = isCourse(p);
  const others = products.filter((x) => x.id !== p.id && isCourse(x) === course).slice(0, 4);
  return (
    <div className="mx-auto max-w-7xl px-6 py-8 sm:py-12">
      <Link href={course ? "/cursos" : "/productos"} className="text-sm underline underline-offset-4">{course ? "Todos los cursos" : "Todos los productos"}</Link>
      <div className="mt-6 grid gap-8 lg:grid-cols-2 lg:gap-14">
        <div className="aspect-square overflow-hidden rounded-[2rem] bg-rosa-100 shadow-soft">
          {p.image_url && <img src={p.image_url} alt={p.name} width={800} height={800} className="h-full w-full object-cover" />}
        </div>
        <div>
          <h1 className="font-serif text-4xl font-semibold leading-[1.05] sm:text-5xl">{p.name}</h1>
          <p className="mt-2 text-sm">{KIND_LABELS[p.kind]}</p>
          <p className="mt-5 text-lg leading-relaxed">{p.summary}</p>
          {p.includes.length > 0 && (
            <>
              <h2 className="mt-6 font-medium">{course ? "Qué aprenderás" : "Incluye"}</h2>
              <ul className="mt-2 list-disc space-y-1 pl-5 leading-relaxed marker:text-marca">{p.includes.map((x) => <li key={x}>{x}</li>)}</ul>
            </>
          )}
          {video && <a href={video} target="_blank" rel="noopener noreferrer" className="mt-4 inline-block font-medium underline underline-offset-4">Ver el video</a>}

          <div className="mt-8 rounded-3xl bg-white p-6 shadow-soft">
            <p className="font-serif text-3xl font-semibold">{price || "Consulta el precio por WhatsApp"}</p>
            <div className="mt-5 flex flex-col gap-3">
              {hotmart && <a href={hotmart} target="_blank" rel="noopener noreferrer" className="btn-primary !py-3 !text-base">Comprar en Hotmart</a>}
              {paypal && <a href={paypal} target="_blank" rel="noopener noreferrer" className={`${hotmart ? "btn-secondary" : "btn-primary"} !py-3 !text-base`}>Pagar con PayPal</a>}
              {order && <a href={order} target="_blank" rel="noopener noreferrer" className={`${direct ? "btn-secondary" : "btn-primary"} !py-3 !text-base`}>Pedir por WhatsApp</a>}
            </div>
            {yape ? (
              <div className="mt-6 flex flex-wrap items-center gap-5 border-t border-rosa-200 pt-5">
                {s.yape_qr_url && <img src={s.yape_qr_url} alt="Código QR de Yape" className="h-36 w-36 rounded-xl object-contain" />}
                <div className="min-w-48 flex-1 text-sm leading-relaxed">
                  <h2 className="text-base font-medium">Paga con Yape</h2>
                  {s.yape_number && <p className="mt-1">Número: <strong>{s.yape_number}</strong></p>}
                  {s.yape_name && <p>A nombre de: {s.yape_name}</p>}
                  {receipt && <a href={receipt} target="_blank" rel="noopener noreferrer" className="mt-2 inline-block font-medium underline underline-offset-4">Enviar mi comprobante</a>}
                </div>
              </div>
            ) : (
              <p className="mt-5 text-sm">Aceptamos Yape, PayPal y Hotmart.</p>
            )}
            <p className="mt-4 text-sm">{course ? "Curso en línea." : "Producto digital: no se envía nada físico."} Lee las <Link href="/condiciones" className="underline underline-offset-4">condiciones de uso</Link>.</p>
          </div>
        </div>
      </div>
      {others.length > 0 && (
        <section className="mt-16">
          <h2 className="mb-6 font-serif text-3xl font-semibold">También te puede servir</h2>
          <div className="grid grid-cols-2 gap-4 sm:gap-6 lg:grid-cols-4">{others.map((x) => <ProductCard key={x.id} product={x} />)}</div>
        </section>
      )}
    </div>
  );
}
