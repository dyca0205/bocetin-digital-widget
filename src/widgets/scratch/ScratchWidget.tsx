"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import { getMetalStops } from "@/lib/metals";
import { fontStack } from "@/lib/fonts";
import { formatDateParts, type ScratchConfig } from "./config";
import { HEART_H, HEART_PATH, HEART_W } from "./heartPath";
import { clearedFraction, paintMetalHeart } from "./paintMetal";
import { measureText, textCss, useGoogleFonts } from "../shared";

export interface ScratchControls {
  /** Cambia este número para reiniciar el raspado. */
  resetKey?: number;
  /** Cambia este número para descubrir la fecha completa. */
  revealKey?: number;
}

export default function ScratchWidget({ config: c, resetKey = 0, revealKey = 0 }: { config: ScratchConfig } & ScratchControls) {
  const fontsReady = useGoogleFonts([c.title.font, c.subtitle.font, c.dateText.font, c.hint.font]);
  const parts = formatDateParts(c);
  const bg = c.transparentBg ? "transparent" : c.bgColor;
  const decor = c.decorHeart ? <DecorHeart color={c.decorColor} size={c.decorSize} /> : null;

  return (
    <div style={{ background: bg, padding: c.padding, display: "flex", flexDirection: "column", alignItems: "center", gap: c.blockSpacing, textAlign: "center" }}>
      {c.title.show && c.title.text && <h2 style={textCss(c.title)}>{c.title.text}</h2>}
      {c.subtitle.show && c.subtitle.text && <p style={textCss(c.subtitle, { maxWidth: c.heartSize * 3 + c.gap * 2 })}>{c.subtitle.text}</p>}
      {decor}
      <div style={{ display: "flex", alignItems: "center", gap: c.gap }}>
        {parts.map((p, i) => (
          <ScratchHeart key={i} index={i} text={p} config={c} resetKey={resetKey} revealKey={revealKey} fontsReady={fontsReady} />
        ))}
      </div>
      {c.hint.show && c.hint.text && <p style={textCss(c.hint)}>{c.hint.text}</p>}
    </div>
  );
}

function DecorHeart({ color, size }: { color: string; size: number }) {
  return (
    <svg width={size} height={size * 0.9} viewBox={`0 0 ${HEART_W} ${HEART_H}`} aria-hidden>
      <path d={HEART_PATH} fill={color} />
    </svg>
  );
}

function ScratchHeart({ index, text, config: c, resetKey, revealKey, fontsReady }: {
  index: number; text: string; config: ScratchConfig; resetKey: number; revealKey: number; fontsReady: number;
}) {
  const W = c.heartSize, H = Math.round(c.heartSize * (HEART_H / HEART_W));
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const total = useRef(0);
  const last = useRef<{ x: number; y: number } | null>(null);
  const drawing = useRef(false);
  const checkTimer = useRef<number | null>(null);
  const [revealed, setRevealed] = useState(false);
  const [painted, setPainted] = useState(false);
  const stops = getMetalStops(c.metal, c.customMetal);
  const paintKey = `${W}|${stops.join()}|${c.texture}|${resetKey}`;

  // Pinta la capa metálica (se repite al reiniciar o cambiar el acabado)
  useEffect(() => {
    const cv = canvasRef.current;
    if (!cv) return;
    const dpr = Math.min(3, Math.max(2, window.devicePixelRatio || 1));
    cv.width = Math.round(W * dpr);
    cv.height = Math.round(H * dpr);
    total.current = paintMetalHeart(cv, stops, c.texture, 11 + index * 31);
    setRevealed(false);
    setPainted(true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [paintKey]);

  useEffect(() => { if (revealKey) setRevealed(true); }, [revealKey]);

  const scheduleCheck = useCallback(() => {
    if (checkTimer.current) return;
    checkTimer.current = window.setTimeout(() => {
      checkTimer.current = null;
      const cv = canvasRef.current;
      if (!cv || !c.autoReveal) return;
      if (clearedFraction(cv, total.current) * 100 >= c.autoReveal) setRevealed(true);
    }, 140);
  }, [c.autoReveal]);

  const toCanvas = (clientX: number, clientY: number) => {
    const cv = canvasRef.current!;
    const r = cv.getBoundingClientRect();
    return { x: ((clientX - r.left) / r.width) * cv.width, y: ((clientY - r.top) / r.height) * cv.height };
  };

  const scratch = (clientX: number, clientY: number) => {
    const cv = canvasRef.current;
    if (!cv) return;
    const ctx = cv.getContext("2d", { willReadFrequently: true })!;
    const p = toCanvas(clientX, clientY);
    const brush = c.brushSize * (cv.width / W);
    ctx.save();
    ctx.globalCompositeOperation = "destination-out";
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.lineWidth = brush;
    ctx.strokeStyle = "rgba(0,0,0,1)";
    ctx.fillStyle = "rgba(0,0,0,1)";
    if (last.current) {
      ctx.beginPath();
      ctx.moveTo(last.current.x, last.current.y);
      ctx.lineTo(p.x, p.y);
      ctx.stroke();
    } else {
      ctx.beginPath();
      ctx.arc(p.x, p.y, brush / 2, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
    last.current = p;
    scheduleCheck();
  };

  // Eventos táctiles y de mouse (Pointer Events + respaldo para navegadores antiguos)
  useEffect(() => {
    const cv = canvasRef.current;
    if (!cv) return;
    const end = () => { drawing.current = false; last.current = null; scheduleCheck(); };
    if (typeof window.PointerEvent !== "undefined") {
      const down = (e: PointerEvent) => { e.preventDefault(); drawing.current = true; last.current = null; try { cv.setPointerCapture(e.pointerId); } catch {} scratch(e.clientX, e.clientY); };
      const move = (e: PointerEvent) => {
        if (!drawing.current) return;
        e.preventDefault();
        const evs = (e as any).getCoalescedEvents?.() as PointerEvent[] | undefined;
        if (evs && evs.length) evs.forEach((ev) => scratch(ev.clientX, ev.clientY));
        else scratch(e.clientX, e.clientY);
      };
      cv.addEventListener("pointerdown", down);
      cv.addEventListener("pointermove", move);
      cv.addEventListener("pointerup", end);
      cv.addEventListener("pointercancel", end);
      return () => {
        cv.removeEventListener("pointerdown", down);
        cv.removeEventListener("pointermove", move);
        cv.removeEventListener("pointerup", end);
        cv.removeEventListener("pointercancel", end);
      };
    }
    const tStart = (e: TouchEvent) => { e.preventDefault(); drawing.current = true; last.current = null; scratch(e.touches[0].clientX, e.touches[0].clientY); };
    const tMove = (e: TouchEvent) => { e.preventDefault(); if (drawing.current) scratch(e.touches[0].clientX, e.touches[0].clientY); };
    const mDown = (e: MouseEvent) => { drawing.current = true; last.current = null; scratch(e.clientX, e.clientY); };
    const mMove = (e: MouseEvent) => { if (drawing.current) scratch(e.clientX, e.clientY); };
    cv.addEventListener("touchstart", tStart, { passive: false });
    cv.addEventListener("touchmove", tMove, { passive: false });
    cv.addEventListener("touchend", end);
    cv.addEventListener("mousedown", mDown);
    (window as Window).addEventListener("mousemove", mMove);
    (window as Window).addEventListener("mouseup", end);
    return () => {
      cv.removeEventListener("touchstart", tStart);
      cv.removeEventListener("touchmove", tMove);
      cv.removeEventListener("touchend", end);
      cv.removeEventListener("mousedown", mDown);
      (window as Window).removeEventListener("mousemove", mMove);
      (window as Window).removeEventListener("mouseup", end);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [c.brushSize, W, scheduleCheck]);

  // Texto ajustado al ancho del corazón
  const dt = c.dateText;
  const weight = dt.bold ? 700 : 400;
  const style = dt.italic ? "italic" : "normal";
  const maxW = W * 0.66;
  const [size, setSize] = useState(dt.size);
  useEffect(() => {
    const measured = measureText(text, `${style} ${weight} ${dt.size}px ${fontStack(dt.font)}`) + dt.letterSpacing * text.length;
    setSize(measured > maxW ? dt.size * (maxW / measured) : dt.size);
  }, [text, style, weight, dt.size, dt.font, dt.letterSpacing, maxW, fontsReady]);

  return (
    <div style={{ position: "relative", width: W, height: H, flex: "0 0 auto" }}>
      <svg width={W} height={H} viewBox={`0 0 ${HEART_W} ${HEART_H}`} style={{ position: "absolute", inset: 0, overflow: "visible" }} aria-hidden>
        <path d={HEART_PATH} fill={c.innerColor} />
      </svg>
      <div style={{ position: "absolute", left: 0, right: 0, top: "8%", bottom: "22%", display: "flex", alignItems: "center", justifyContent: "center" }}>
        <span style={{ fontFamily: fontStack(dt.font), fontSize: size, color: dt.color, fontWeight: weight, fontStyle: style, letterSpacing: `${dt.letterSpacing}px`, whiteSpace: "nowrap", lineHeight: 1, visibility: painted ? "visible" : "hidden" }}>
          {text}
        </span>
      </div>
      <canvas
        ref={canvasRef}
        aria-label={`Corazón ${index + 1} para raspar`}
        style={{
          position: "absolute", inset: 0, width: W, height: H, touchAction: "none", cursor: "grab",
          opacity: revealed ? 0 : 1, transition: "opacity .9s ease", pointerEvents: revealed ? "none" : "auto",
          filter: "drop-shadow(0 6px 10px rgba(133,81,106,.25))",
        }}
      />
      {c.strokeWidth > 0 && (
        <svg width={W} height={H} viewBox={`0 0 ${HEART_W} ${HEART_H}`} style={{ position: "absolute", inset: 0, overflow: "visible", pointerEvents: "none" }} aria-hidden>
          <path d={HEART_PATH} fill="none" stroke={c.strokeColor} strokeWidth={c.strokeWidth} vectorEffect="non-scaling-stroke" />
        </svg>
      )}
    </div>
  );
}
