"use client";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import { useAuth } from "./AuthProvider";
import { IconHeart, IconMenu } from "./Icons";

const LINKS = [
  { href: "/", label: "Inicio" },
  { href: "/mis-widgets", label: "Mis widgets" },
  { href: "/widgets", label: "Todos los widgets" },
  { href: "/ayuda-canva", label: "Ayuda para Canva" },
];

export default function SiteNav() {
  const path = usePathname();
  const router = useRouter();
  const { user, store } = useAuth();
  const [open, setOpen] = useState(false);
  const isActive = (h: string) => (h === "/" ? path === "/" : path?.startsWith(h));
  return (
    <header className="sticky top-0 z-40 border-b border-rosa-200/60 bg-white/80 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6">
        <Link href="/" className="flex items-center gap-2.5">
          <span className="flex h-9 w-9 items-center justify-center rounded-full bg-gradient-to-br from-empolvado to-palo text-white shadow-soft"><IconHeart width={18} height={18} /></span>
          <span className="leading-none">
            <span className="block font-serif text-xl font-semibold tracking-[0.18em] text-borgona">BOCETIN</span>
            <span className="block text-[9px] font-medium tracking-[0.42em] text-palo">DIGITAL WIDGET</span>
          </span>
        </Link>
        <nav className="hidden items-center gap-1 md:flex">
          {LINKS.map((l) => (
            <Link key={l.href} href={l.href} className={`rounded-full px-4 py-2 text-sm transition ${isActive(l.href) ? "bg-rosa-100 font-medium text-borgona" : "text-borgona/75 hover:bg-rosa-50 hover:text-borgona"}`}>{l.label}</Link>
          ))}
        </nav>
        <div className="hidden items-center gap-2 md:flex">
          {store.mode === "local" ? (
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
        <button className="btn-ghost md:hidden" onClick={() => setOpen(!open)} aria-label="Abrir menú"><IconMenu /></button>
      </div>
      {open && (
        <nav className="border-t border-rosa-100 bg-white px-4 py-3 md:hidden">
          {LINKS.map((l) => (
            <Link key={l.href} href={l.href} onClick={() => setOpen(false)} className={`block rounded-xl px-3 py-2.5 text-sm ${isActive(l.href) ? "bg-rosa-100 font-medium" : ""}`}>{l.label}</Link>
          ))}
          <div className="mt-2 border-t border-rosa-100 pt-2">
            {store.mode === "local" ? <span className="px-3 text-xs">Modo local</span>
              : user ? <button className="btn-ghost" onClick={async () => { await store.signOut(); setOpen(false); router.push("/"); }}>Salir ({user.email})</button>
              : <Link href="/entrar" onClick={() => setOpen(false)} className="btn-primary">Entrar</Link>}
          </div>
        </nav>
      )}
    </header>
  );
}
