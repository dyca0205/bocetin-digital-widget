"use client";
import { useMemo, useState } from "react";
import { KIND_LABELS, isCourse, type ProductKind } from "@/lib/site";
import ProductCard from "./ProductCard";
import { useSite } from "./SiteProvider";

const fold = (s: string) => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();

export default function ProductsView() {
  const { products: all } = useSite();
  const products = useMemo(() => all.filter((p) => !isCourse(p)), [all]);
  const [q, setQ] = useState("");
  const [kind, setKind] = useState<ProductKind | "">("");
  const kinds = (Object.keys(KIND_LABELS) as ProductKind[]).filter((k) => products.some((p) => p.kind === k));
  const list = useMemo(() => products.filter((p) => (!kind || p.kind === kind) && fold([p.name, p.summary, ...p.includes].join(" ")).includes(fold(q.trim()))), [products, q, kind]);
  return (
    <div className="mx-auto max-w-7xl px-6 py-12">
      <header className="mb-8 flex flex-wrap items-end justify-between gap-5">
        <div>
          <h1 className="font-serif text-5xl font-semibold">Productos digitales</h1>
          <p className="mt-2 text-borgona/85">Invitaciones, cajas, moldes y más para tus eventos.</p>
        </div>
        <input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Buscar: cajas, bodas…" aria-label="Buscar productos" className="campo w-full sm:w-72" />
      </header>
      {kinds.length > 1 && (
        <div className="mb-6 flex flex-wrap gap-2">
          {(["", ...kinds] as const).map((k) => (
            <button key={k || "todos"} aria-pressed={kind === k} onClick={() => setKind(k)} className={`rounded-full px-4 py-2 text-sm ${kind === k ? "bg-borgona text-white" : "bg-white hover:bg-rosa-100"}`}>{k ? KIND_LABELS[k] : "Todos"}</button>
          ))}
        </div>
      )}
      {list.length ? (
        <div className="grid grid-cols-2 gap-4 sm:gap-6 lg:grid-cols-4">{list.map((p) => <ProductCard key={p.id} product={p} />)}</div>
      ) : (
        <p className="rounded-3xl bg-white p-10 text-center">{products.length ? "No encontramos productos con esa búsqueda." : "Muy pronto verás aquí nuestros productos."}</p>
      )}
    </div>
  );
}
