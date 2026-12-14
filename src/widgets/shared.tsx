"use client";
import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { fontStack, googleFontsHref } from "@/lib/fonts";
import type { TextStyle } from "@/lib/types";

const useIso = typeof window !== "undefined" ? useLayoutEffect : useEffect;

/** Carga las tipografías de Google necesarias (una sola vez por combinación). */
export function useGoogleFonts(families: string[]) {
  const key = Array.from(new Set(families)).sort().join("|");
  const [ready, setReady] = useState(0);
  useEffect(() => {
    const href = googleFontsHref(key.split("|").filter(Boolean));
    if (!href) return;
    let link = document.querySelector<HTMLLinkElement>(`link[data-bocetin-fonts="${CSS.escape(href)}"]`);
    if (!link) {
      link = document.createElement("link");
      link.rel = "stylesheet";
      link.href = href;
      link.dataset.bocetinFonts = href;
      document.head.appendChild(link);
    }
    let alive = true;
    const families = key.split("|").filter(Boolean);
    Promise.all(families.map((f) => document.fonts.load(`16px "${f}"`).catch(() => null)))
      .then(() => document.fonts.ready)
      .then(() => alive && setReady((n) => n + 1));
    return () => { alive = false; };
  }, [key]);
  return ready;
}

export function textCss(t: TextStyle, extra?: CSSProperties): CSSProperties {
  return {
    fontFamily: fontStack(t.font),
    fontSize: t.size,
    color: t.color,
    fontWeight: t.bold ? 700 : 400,
    fontStyle: t.italic ? "italic" : "normal",
    letterSpacing: `${t.letterSpacing}px`,
    lineHeight: 1.15,
    margin: 0,
    ...extra,
  };
}

/**
 * Escala el contenido para que quepa en el contenedor (útil dentro de iframes de Canva).
 * mode "width": solo reduce si falta ancho. mode "contain": ajusta a ancho y alto (puede ampliar).
 */
export function FitBox({ children, mode = "width", maxScale = 1, className, style }: {
  children: ReactNode; mode?: "width" | "contain"; maxScale?: number; className?: string; style?: CSSProperties;
}) {
  const outer = useRef<HTMLDivElement>(null);
  const inner = useRef<HTMLDivElement>(null);
  const [s, setS] = useState({ scale: 1, w: 0, h: 0 });
  useIso(() => {
    const o = outer.current, i = inner.current;
    if (!o || !i) return;
    const measure = () => {
      const iw = i.offsetWidth, ih = i.offsetHeight;
      const ow = o.clientWidth, oh = o.clientHeight;
      if (!iw || !ih) return;
      let scale = ow / iw;
      if (mode === "contain" && oh) scale = Math.min(scale, oh / ih);
      scale = Math.min(scale, maxScale);
      setS((p) => (Math.abs(p.scale - scale) < 0.002 && p.w === iw && p.h === ih ? p : { scale, w: iw, h: ih }));
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(o); ro.observe(i);
    return () => ro.disconnect();
  }, [mode, maxScale]);
  return (
    <div ref={outer} className={className}
      style={{ width: "100%", height: mode === "contain" ? "100%" : s.h ? s.h * s.scale : undefined, position: "relative", overflow: "hidden", ...style }}>
      <div ref={inner}
        style={{
          position: "absolute", left: "50%", top: mode === "contain" ? "50%" : 0,
          transform: `translate(-50%, ${mode === "contain" ? "-50%" : "0"}) scale(${s.scale})`,
          transformOrigin: mode === "contain" ? "center center" : "top center",
          width: "max-content",
        }}>
        {children}
      </div>
    </div>
  );
}

/** Mide el ancho de un texto con una fuente determinada. */
export function measureText(text: string, font: string): number {
  if (typeof document === "undefined") return 0;
  const c = (measureText as any)._c || ((measureText as any)._c = document.createElement("canvas"));
  const ctx = c.getContext("2d")!;
  ctx.font = font;
  return ctx.measureText(text).width;
}
