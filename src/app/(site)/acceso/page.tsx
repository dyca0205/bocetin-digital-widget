import AccessForm from "@/components/site/AccessForm";
import { safeNext } from "@/lib/widgetAccess";

export const metadata = { title: "Acceso a los widgets", robots: { index: false } };

export default async function AccessPage({ searchParams }: { searchParams: Promise<{ next?: string | string[] }> }) {
  return <AccessForm next={safeNext((await searchParams).next)} />;
}
