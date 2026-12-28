import { NextResponse, type NextRequest } from "next/server";
import { ACCESS_COOKIE, checkPassword } from "@/lib/widgetAccess";

export async function POST(req: NextRequest) {
  const body = await req.json().catch(() => null);
  const password = typeof body?.password === "string" ? body.password.trim() : "";
  if (!password || password.length > 72) return NextResponse.json({ error: "Escribe la contraseña." }, { status: 400 });
  try {
    const pass = await checkPassword(password);
    if (!pass) return NextResponse.json({ error: "La contraseña no es correcta." }, { status: 401 });
    const res = NextResponse.json({ ok: true });
    res.cookies.set(ACCESS_COOKIE, pass, { httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "lax", path: "/", maxAge: 60 * 60 * 24 * 30 });
    return res;
  } catch (e) {
    console.error(e);
    return NextResponse.json({ error: "No pudimos comprobar la contraseña. Inténtalo de nuevo en un momento." }, { status: 503 });
  }
}
