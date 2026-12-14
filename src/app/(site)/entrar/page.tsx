"use client";
import { Suspense, useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useAuth } from "@/components/AuthProvider";

function safeNext(n: string | null) { return n && n.startsWith("/") && !n.startsWith("//") ? n : "/mis-widgets"; }

function LoginForm() {
  const { store, user } = useAuth();
  const router = useRouter();
  const next = safeNext(useSearchParams().get("next"));
  const [mode, setMode] = useState<"entrar" | "registro" | "recuperar">("entrar");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [msg, setMsg] = useState<{ t: string; ok: boolean } | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => { if (user && store.mode === "supabase") router.replace(next); }, [user, store.mode, next, router]);

  if (store.mode === "local") {
    return (
      <div className="card mx-auto max-w-md p-8 text-center">
        <h1 className="font-serif text-3xl font-semibold">Modo local</h1>
        <p className="mt-3 text-sm text-borgona/75">Esta copia todavía no está conectada a Supabase, así que tu espacio de trabajo vive en este navegador. Al configurar Supabase se activan las cuentas con correo y contraseña.</p>
        <button className="btn-primary mt-6" onClick={() => router.push(next)}>Continuar</button>
      </div>
    );
  }

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true); setMsg(null);
    try {
      if (mode === "entrar") { await store.signIn(email.trim(), password); router.replace(next); }
      else if (mode === "registro") {
        if (password.length < 8) throw new Error("La contraseña debe tener al menos 8 caracteres.");
        const r = await store.signUp(email.trim(), password);
        if (r.needsConfirmation) setMsg({ t: "Te enviamos un correo para confirmar tu cuenta. Ábrelo y vuelve a entrar.", ok: true });
        else router.replace(next);
      } else {
        await store.resetPassword(email.trim());
        setMsg({ t: "Si el correo existe, recibirás un enlace para crear una nueva contraseña.", ok: true });
      }
    } catch (er: any) { setMsg({ t: er.message, ok: false }); } finally { setBusy(false); }
  };

  return (
    <form onSubmit={submit} className="card mx-auto max-w-md space-y-4 p-8">
      <div className="text-center">
        <h1 className="font-serif text-4xl font-semibold">{mode === "entrar" ? "Bienvenida" : mode === "registro" ? "Crea tu cuenta" : "Recuperar acceso"}</h1>
        <p className="mt-2 text-sm text-borgona/70">{mode === "registro" ? "Tu espacio de trabajo privado, gratis." : mode === "entrar" ? "Entra a tu espacio de trabajo." : "Te enviaremos un enlace a tu correo."}</p>
      </div>
      <label className="block">
        <span className="mb-1 block text-[12px] uppercase tracking-wider text-palo">Correo electrónico</span>
        <input type="email" required autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} className="w-full rounded-xl border border-rosa-200 px-3 py-2.5 outline-none focus:border-palo" />
      </label>
      {mode !== "recuperar" && (
        <label className="block">
          <span className="mb-1 block text-[12px] uppercase tracking-wider text-palo">Contraseña</span>
          <input type="password" required minLength={mode === "registro" ? 8 : 1} autoComplete={mode === "registro" ? "new-password" : "current-password"} value={password} onChange={(e) => setPassword(e.target.value)} className="w-full rounded-xl border border-rosa-200 px-3 py-2.5 outline-none focus:border-palo" />
        </label>
      )}
      {msg && <p className={`rounded-xl px-3 py-2 text-sm ${msg.ok ? "bg-green-50 text-green-700" : "bg-red-50 text-red-600"}`}>{msg.t}</p>}
      <button className="btn-primary w-full" disabled={busy}>{busy ? "Un momento…" : mode === "entrar" ? "Entrar" : mode === "registro" ? "Crear cuenta" : "Enviar enlace"}</button>
      <div className="flex flex-wrap justify-between gap-2 text-xs">
        {mode !== "entrar" ? <button type="button" className="underline" onClick={() => setMode("entrar")}>Ya tengo cuenta</button> : <button type="button" className="underline" onClick={() => setMode("registro")}>Crear cuenta nueva</button>}
        {mode === "entrar" && <button type="button" className="underline" onClick={() => setMode("recuperar")}>¿Olvidaste tu contraseña?</button>}
      </div>
    </form>
  );
}

export default function LoginPage() {
  return <div className="px-6 py-16"><Suspense fallback={null}><LoginForm /></Suspense></div>;
}
