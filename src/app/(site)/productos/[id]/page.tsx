import type { Metadata } from "next";
import ProductView from "@/components/site/ProductView";
import { fetchSite } from "@/lib/siteFetch";

type Props = { params: Promise<{ id: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  const p = (await fetchSite()).products.find((x) => x.id === id);
  if (!p) return { title: "Producto", robots: { index: false } };
  return { title: p.name, description: p.summary, openGraph: { title: p.name, description: p.summary, images: p.image_url ? [p.image_url] : [] } };
}

export default async function ProductPage({ params }: Props) { return <ProductView id={(await params).id} />; }
