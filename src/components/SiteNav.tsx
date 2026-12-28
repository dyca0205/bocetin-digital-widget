"use client";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import { useAuth } from "./AuthProvider";
import { IconMenu } from "./Icons";
import Logo from "./site/Logo";

const LINKS = [
  { href: "/", label: "Inicio" },
  { href: "/productos", label: "Productos" },
  { href: "/cursos", label: "Cursos" },
  { href: "/widgets", label: "Widgets" },
  { href: "/mis-widgets", label: "Mis widgets" },
  { href: "/ayuda-canva", label: "Ayuda para Canva" },
];

export default function SiteNav() {
  const path = usePathname();
  const router = useRouter();
  const { user, store } = useAuth();
  const [open, setOpen] = useState(false);
  const isActive = (h: string) => (h === "/" ? path === "/" : path?.startsWith(h));
  // Solo se avisa donde se guarda trabajo; quien visita la tienda no necesita verlo.
  const localHint = store.mode === "local" && /^\/(mis-widgets|editor|admin)/.test(path || "");
  return (
    <header className="sticky top-0 z-40 border-b border-rosa-200/60 bg-white/80 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6">
        <Link href="/" aria-label="Bocetin Digital, inicio"><Logo className="h-12" /></Link>
        <nav className="hidden items-center gap-1 lg:flex">
          {LINKS.map((l) => (
            <Link key={l.href} href={l.href} className={`rounded-full px-4 py-2 text-sm transition ${isActive(l.href) ? "bg-rosa-100 font-medium text-borgona" : "text-borgona hover:bg-rosa-50 hover:text-borgona"}`}>{l.label}</Link>
          ))}
        </nav>
        <div className="hidden items-center gap-2 lg:flex">
          {store.mode === "local" ? localHint && (
            <span className="rounded-full bg-rosa-100 px-3 py-1 text-xs text-borgona/80" title="Sin servidor configurado: los widgets se guardan en este navegador">Modo local</span>
          ) : user ? (
            <>
              <span className="max-w-[160px] truncate text-xs text-borgona/70">{user.email}</span>
              <button className="btn-ghost text-xs" onClick={async () => { await store.signOut(); router.push("/"); }}>Salir</button>
            </>
          ) : (
            <Link href="/entrar" className="btn-primary !py-2">Entrar</Link>
          )}
        </div>
        <button className="btn-ghost lg:hidden" onClick={() => setOpen(!open)} aria-expanded={open} aria-label={open ? "Cerrar menú" : "Abrir menú"}><IconMenu /></button>
      </div>
      {open && (
        <nav className="border-t border-rosa-100 bg-white px-4 py-3 lg:hidden">
          {LINKS.map((l) => (
            <Link key={l.href} href={l.href} onClick={() => setOpen(false)} className={`block rounded-xl px-3 py-2.5 text-sm ${isActive(l.href) ? "bg-rosa-100 font-medium" : ""}`}>{l.label}</Link>
          ))}
          {store.mode !== "local" && <div className="mt-2 border-t border-rosa-100 pt-2">
            {user ? <button className="btn-ghost" onClick={async () => { await store.signOut(); setOpen(false); router.push("/"); }}>Salir ({user.email})</button>
              : <Link href="/entrar" onClick={() => setOpen(false)} className="btn-primary">Entrar</Link>}
          </div>}
        </nav>
      )}
    </header>
  );
}
