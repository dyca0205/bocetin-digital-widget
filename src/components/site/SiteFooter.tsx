"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { safeUrl, whatsappUrl } from "@/lib/site";
import { IconWhatsapp } from "@/components/Icons";
import Logo from "./Logo";
import { useSite } from "./SiteProvider";

export default function SiteFooter() {
  const { settings } = useSite();
  const path = usePathname() || "/";
  const wa = whatsappUrl(settings.whatsapp, "Hola Bocetin Digital, quiero más información.");
  const tiktok = safeUrl(settings.tiktok_url);
  const floating = wa && !/^\/(admin|editor)/.test(path);
  return (
    <footer className="border-t border-rosa-200/60 bg-white">
      <div className="mx-auto grid max-w-7xl gap-8 px-6 py-12 text-sm sm:grid-cols-3">
        <div>
          <Logo className="h-14" />
          <p className="mt-4 max-w-xs leading-relaxed text-borgona/80">Archivos digitales editables para eventos, decoración y emprendimiento.</p>
        </div>
        <nav aria-label="Pie de página" className="flex flex-col items-start gap-2.5">
          <Link href="/productos" className="hover:underline">Productos digitales</Link>
          <Link href="/cursos" className="hover:underline">Cursos</Link>
          <Link href="/widgets" className="hover:underline">Widgets para Canva</Link>
          <Link href="/ayuda-canva" className="hover:underline">Ayuda para Canva</Link>
          <Link href="/condiciones" className="hover:underline">Condiciones de uso</Link>
        </nav>
        <div className="flex flex-col items-start gap-2.5">
          {wa && <a href={wa} target="_blank" rel="noopener noreferrer" className="hover:underline">WhatsApp</a>}
          {tiktok && <a href={tiktok} target="_blank" rel="noopener noreferrer" className="hover:underline">TikTok</a>}
          <Link href="/admin" className="hover:underline">Administrar</Link>
        </div>
      </div>
      {floating && (
        <a href={wa} target="_blank" rel="noopener noreferrer" aria-label="Escribir por WhatsApp" className="fixed bottom-5 right-5 z-30 flex h-14 w-14 items-center justify-center rounded-full bg-[#1FA855] text-white shadow-card transition hover:scale-105">
          <IconWhatsapp width={28} height={28} />
        </a>
      )}
    </footer>
  );
}
