import { NextResponse, type NextRequest } from "next/server";
import { fetchPublishedWidget } from "@/lib/publicFetch";
import { embedSize, isWidgetType } from "@/widgets/registry";
import { WIDGET_LABELS } from "@/lib/types";

const DEMO_TYPES: Record<string, "raspa" | "locket" | "countdown"> = { "demo-raspa": "raspa", "demo-locket": "locket", "demo-countdown": "countdown" };

const CORS = { "Access-Control-Allow-Origin": "*", "Cache-Control": "public, max-age=60" };

const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;");

/** Endpoint oEmbed (https://oembed.com) — tipo "rich" con un iframe al widget publicado. */
export async function GET(req: NextRequest) {
  const sp = req.nextUrl.searchParams;
  const url = sp.get("url") || "";
  const format = sp.get("format") || "json";
  if (format !== "json") return new NextResponse("Formato no soportado", { status: 501, headers: CORS });
  const m = /\/w\/([a-z0-9-]{8,64})\/?(?:[?#].*)?$/i.exec(url);
  if (!m) return NextResponse.json({ error: "URL no válida" }, { status: 404, headers: CORS });
  const demo = DEMO_TYPES[m[1]];
  const w = demo ? { public_id: m[1], type: demo, name: "Demo", config: { transparentBg: true }, updated_at: "" } : await fetchPublishedWidget(m[1]);
  if (!w || !isWidgetType(w.type)) return NextResponse.json({ error: "No encontrado" }, { status: 404, headers: CORS });

  const origin = process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/$/, "") || req.nextUrl.origin;
  const src = `${origin}/w/${w.public_id}`;
  let { width, height } = embedSize(w.type, w.config);
  const maxW = parseInt(sp.get("maxwidth") || "0", 10);
  const maxH = parseInt(sp.get("maxheight") || "0", 10);
  let k = 1;
  if (maxW > 0 && width > maxW) k = Math.min(k, maxW / width);
  if (maxH > 0 && height > maxH) k = Math.min(k, maxH / height);
  width = Math.round(width * k); height = Math.round(height * k);
  const title = `${w.name} · ${WIDGET_LABELS[w.type]}`;

  return NextResponse.json({
    version: "1.0",
    type: "rich",
    provider_name: "BOCETIN DIGITAL WIDGET",
    provider_url: origin,
    title,
    width,
    height,
    html: `<iframe src="${esc(src)}" title="${esc(title)}" width="${width}" height="${height}" style="border:0;background:transparent;" allowtransparency="true" allow="fullscreen" loading="lazy"></iframe>`,
    thumbnail_url: `${origin}/embed-preview.png`,
    thumbnail_width: 1200,
    thumbnail_height: 630,
  }, { headers: CORS });
}

export async function OPTIONS() {
  return new NextResponse(null, { status: 204, headers: { ...CORS, "Access-Control-Allow-Methods": "GET, OPTIONS" } });
}
