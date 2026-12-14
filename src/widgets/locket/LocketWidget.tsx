"use client";
import { lazy, Suspense, useEffect, useState } from "react";
import { textCss, useGoogleFonts } from "../shared";
import type { LocketConfig } from "./config";

const LocketScene = lazy(() => import("./LocketScene"));

export default function LocketWidget({ config: c, forceOpen }: { config: LocketConfig; forceOpen?: boolean }) {
  const fontsReady = useGoogleFonts([c.inscription.font, c.instructions.font]);
  const [open, setOpen] = useState(false);
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  useEffect(() => { if (forceOpen !== undefined) setOpen(forceOpen); }, [forceOpen]);
  const H = c.size, W = Math.round(c.size * 2);
  return (
    <div style={{ background: c.transparentBg ? "transparent" : c.bgColor, padding: c.padding, display: "flex", flexDirection: "column", alignItems: "center", gap: 6 }}>
      <div
        role="button"
        tabIndex={0}
        aria-label={open ? "Cerrar medallón" : "Abrir medallón"}
        onClick={() => setOpen((o) => !o)}
        onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); setOpen((o) => !o); } }}
        style={{ width: W, height: H, cursor: "pointer", filter: "drop-shadow(0 18px 22px rgba(80,40,60,.28))", WebkitTapHighlightColor: "transparent", outline: "none" }}
      >
        {mounted && (
          <Suspense fallback={<div style={{ width: W, height: H }} />}>
            <LocketScene cfg={c} open={open} fontsReady={fontsReady} />
          </Suspense>
        )}
      </div>
      {c.instructions.show && c.instructions.text && <p style={textCss(c.instructions)}>{c.instructions.text}</p>}
    </div>
  );
}
