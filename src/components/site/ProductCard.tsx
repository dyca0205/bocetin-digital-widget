import Link from "next/link";
import { KIND_LABELS, priceLabel, type Product } from "@/lib/site";

export default function ProductCard({ product: p }: { product: Product }) {
  const price = priceLabel(p);
  return (
    <article className="group relative flex flex-col overflow-hidden rounded-3xl bg-white shadow-soft transition hover:shadow-card">
      <div className="aspect-square overflow-hidden bg-rosa-100">
        {p.image_url && <img src={p.image_url} alt="" loading="lazy" width={800} height={800} className="h-full w-full object-cover transition duration-500 group-hover:scale-[1.03]" />}
      </div>
      <div className="flex flex-1 flex-col p-4 sm:p-5">
        <h3 className="font-serif text-xl font-semibold leading-tight sm:text-2xl">
          <Link href={`/productos/${p.id}`} className="after:absolute after:inset-0">{p.name}</Link>
        </h3>
        <p className="mt-2 hidden text-sm leading-relaxed text-borgona/85 sm:block">{p.summary}</p>
        <p className="mt-auto pt-3 text-sm font-medium">{price || KIND_LABELS[p.kind]}</p>
      </div>
    </article>
  );
}
