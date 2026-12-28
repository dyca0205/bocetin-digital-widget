import { NextResponse, type NextRequest } from "next/server";
import { ACCESS_COOKIE, canUseWidgets } from "@/lib/widgetAccess";

/** Pide la contraseña para crear y editar widgets. Los enlaces /w/… y /api/oembed no pasan por aquí. */
export async function proxy(req: NextRequest) {
  if (await canUseWidgets(req.cookies.get(ACCESS_COOKIE)?.value)) return NextResponse.next();
  const url = new URL("/acceso", req.url);
  const query = new URLSearchParams(req.nextUrl.search);
  query.delete("_rsc");
  url.searchParams.set("next", req.nextUrl.pathname + (query.size ? `?${query}` : ""));
  const res = NextResponse.redirect(url);
  res.headers.set("Cache-Control", "no-store");
  return res;
}

export const config = { matcher: ["/widgets/:path*", "/mis-widgets/:path*", "/editor/:path*"] };
