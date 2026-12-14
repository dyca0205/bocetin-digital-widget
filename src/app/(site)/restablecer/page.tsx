"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/components/AuthProvider";

export default function ResetPage() {
  const { store, user } = useAuth();
  const router = useRouter();
  const [pw, setPw] = useState("");
  const [msg, setMsg] = useState("");
  return (
    <div className="px-6 py-16">
      <form className="card mx-auto max-w-md space-y-4 p-8" onSubmit={async (e) => {
        e.preventDefault();
        try {
          if (pw.length < 8) throw new Error("Mínimo 8 caracteres.");
          await store.updatePassword(pw);
          router.replace("/mis-widgets");
        } catch (er: any) { setMsg(er.message); }
      }}>
        <h1 className="text-center font-serif text-3xl font-semibold">Nueva contraseña</h1>
        {!user && <p className="text-center text-sm text-borgona/70">Abre esta página desde el enlace que te enviamos por correo.</p>}
        <input type="password" minLength={8} required value={pw} onChange={(e) => setPw(e.target.value)} autoComplete="new-password" className="w-full rounded-xl border border-rosa-200 px-3 py-2.5 outline-none focus:border-palo" placeholder="Mínimo 8 caracteres" />
        {msg && <p className="text-sm text-red-600">{msg}</p>}
        <button className="btn-primary w-full">Guardar contraseña</button>
      </form>
    </div>
  );
}
