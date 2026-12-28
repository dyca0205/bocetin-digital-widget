import type { Metadata } from "next";
import { HAS_SUPABASE } from "@/lib/env";
import { fetchPublishedWidget } from "@/lib/publicFetch";
import { embedSize, isWidgetType, normalizeConfig } from "@/widgets/registry";
import { WIDGET_LABELS } from "@/lib/types";
import PublicWidgetView from "./PublicWidgetView";
import LocalPublicWidget from "./LocalPublicWidget";
import { headers } from "next/headers";
import { googleFontsHref } from "@/lib/fonts";

function collectFonts(v: unknown, out: Set<string> = new Set()): Set<string> {
  if (v && typeof v === "object") for (const [k, x] of Object.entries(v)) { if (k === "font" && typeof x === "string") out.add(x); else collectFonts(x, out); }
  return out;
}

export const dynamic = "force-dynamic";

/** Widgets de demostración, disponibles aunque Supabase no esté configurado (para probar en Canva). */
const DEMOS: Record<string, { type: "raspa" | "locket" | "countdown"; name: string }> = {
  "demo-raspa": { type: "raspa", name: "Demo Raspa Raspa" },
  "demo-locket": { type: "locket", name: "Demo Heart Locket" },
  "demo-countdown": { type: "countdown", name: "Demo Countdown" },
};

async function loadWidget(id: string) {
  const d = DEMOS[id];
  if (d) return { public_id: id, type: d.type, name: d.name, config: { transparentBg: true }, updated_at: new Date().toISOString() };
  return fetchPublishedWidget(id);
}

async function origin() {
  if (process.env.NEXT_PUBLIC_SITE_URL) return process.env.NEXT_PUBLIC_SITE_URL.replace(/\/$/, "");
  const h = await headers();
  const host = h.get("x-forwarded-host") || h.get("host") || "localhost:3000";
  const proto = h.get("x-forwarded-proto") || (host.startsWith("localhost") ? "http" : "https");
  return `${proto}://${host}`;
}

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const { id } = await params;
  const w = await loadWidget(id);
  const base = await origin();
  const url = `${base}/w/${id}`;
  const title = w ? `${w.name} · ${WIDGET_LABELS[w.type]}` : "Widget · BOCETIN DIGITAL WIDGET";
  const description = w ? "Widget interactivo creado con BOCETIN DIGITAL WIDGET." : "Widget interactivo.";
  return {
    title: { absolute: title },
    description,
    alternates: {
      canonical: url,
      types: { "application/json+oembed": `${base}/api/oembed?url=${encodeURIComponent(url)}&format=json` },
    },
    openGraph: { type: "website", title, description, url, images: [{ url: `${base}/embed-preview.png`, width: 1200, height: 630 }] },
    twitter: { card: "summary_large_image", title, description, images: [`${base}/embed-preview.png`] },
  };
}

export default async function PublicWidgetPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!HAS_SUPABASE && !DEMOS[id]) return <LocalPublicWidget publicId={id} />;
  const w = await loadWidget(id);
  if (!w || !isWidgetType(w.type)) {
    return (
      <div className="bocetin-embed flex h-screen items-center justify-center p-6 text-center font-serif text-lg text-borgona">
        Este widget no está disponible.
      </div>
    );
  }
  const base = await origin();
  const size = embedSize(w.type, w.config);
  const fontsHref = googleFontsHref([...collectFonts(normalizeConfig(w.type, w.config))]);
  return (
    <>
      {/* Descubrimiento de Iframely: indica que esta URL es una app incrustable y su proporción */}
      <link rel="iframely app" href={`${base}/w/${id}`} type="text/html" media={`aspect-ratio: ${size.width}/${size.height}; max-width: ${Math.max(size.width, 320)}`} />
      {fontsHref && <link rel="stylesheet" href={fontsHref} precedence="default" />}
      <PublicWidgetView type={w.type} config={w.config} />
    </>
  );
}
