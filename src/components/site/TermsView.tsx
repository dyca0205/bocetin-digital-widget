"use client";
import { useSite } from "./SiteProvider";

export default function TermsView() {
  const { settings } = useSite();
  return (
    <article className="mx-auto max-w-2xl px-6 py-14">
      <h1 className="font-serif text-5xl font-semibold">Condiciones de uso</h1>
      <p className="mt-4 leading-relaxed">Agradecemos tu confianza en Bocetin Digital. Para proteger nuestro trabajo creativo, te pedimos leer estas condiciones antes de comprar.</p>
      <ol className="mt-8 list-decimal space-y-4 pl-5 leading-relaxed">{settings.terms.map((t) => <li key={t}>{t}</li>)}</ol>
    </article>
  );
}
