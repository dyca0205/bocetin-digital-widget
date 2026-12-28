"use client";
import { isCourse, whatsappUrl } from "@/lib/site";
import ProductCard from "./ProductCard";
import { useSite } from "./SiteProvider";

export default function CoursesView() {
  const { products, settings } = useSite();
  const courses = products.filter(isCourse);
  const wa = whatsappUrl(settings.whatsapp, "Hola Bocetin Digital, quiero información sobre los cursos.");
  return (
    <div className="mx-auto max-w-7xl px-6 py-12">
      <h1 className="font-serif text-5xl font-semibold">Cursos</h1>
      <p className="mt-2 text-borgona/85">Clases y videotutoriales para crear tus propios diseños.</p>
      {courses.length ? (
        <div className="mt-8 grid grid-cols-2 gap-4 sm:gap-6 lg:grid-cols-4">{courses.map((p) => <ProductCard key={p.id} product={p} />)}</div>
      ) : (
        <div className="mt-8 rounded-3xl bg-white p-8 shadow-soft sm:p-12">
          <h2 className="font-serif text-3xl font-semibold">Estamos preparando los cursos</h2>
          <p className="mt-2 max-w-xl leading-relaxed">Escríbenos y te contamos qué clases hay disponibles.</p>
          {wa && <a href={wa} target="_blank" rel="noopener noreferrer" className="btn-primary mt-6 !px-6 !py-3 !text-base">Preguntar por los cursos</a>}
        </div>
      )}
    </div>
  );
}
