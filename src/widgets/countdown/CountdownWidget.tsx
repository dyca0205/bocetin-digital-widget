"use client";
import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { fontStack } from "@/lib/fonts";
import { getMetalStops } from "@/lib/metals";
import { shade, withAlpha } from "@/lib/color";
import { HEART_H, HEART_PATH, HEART_W } from "../scratch/heartPath";
import { textCss, useGoogleFonts } from "../shared";
import { splitRemaining, UNIT_LABELS, zonedTimeToUtc, type CountdownConfig, type UnitKey } from "./config";

const MAX_FOR_RING: Record<UnitKey, number> = { days: 365, hours: 24, minutes: 60, seconds: 60 };

function useNow() {
  const [now, setNow] = useState<number | null>(null);
  useEffect(() => {
    let t: number;
    const tick = () => {
      setNow(Date.now());
      t = window.setTimeout(tick, 1000 - (Date.now() % 1000) + 5);
    };
    tick();
    return () => window.clearTimeout(t);
  }, []);
  return now;
}

export default function CountdownWidget({ config: c }: { config: CountdownConfig }) {
  useGoogleFonts([c.title.font, c.subtitle.font, c.endMessage.font, c.numbers.font, c.labels.font]);
  const now = useNow();
  const target = zonedTimeToUtc(c.date, c.time, c.timeZone);
  const remaining = now === null ? null : Math.max(0, Math.floor((target - now) / 1000));
  const finished = remaining !== null && remaining <= 0;
  const parts = splitRemaining(remaining ?? 0, c.units);
  const bg = c.transparentBg ? "transparent" : c.bgColor;
  const vertical = c.layout === "vertical";

  return (
    <div style={{ background: bg, padding: c.padding, display: "flex", flexDirection: "column", alignItems: "center", gap: c.blockSpacing, textAlign: "center", minWidth: 220 }}>
      {c.title.show && c.title.text && <h2 style={textCss(c.title)}>{c.title.text}</h2>}
      {finished ? (
        <p style={textCss(c.endMessage, { padding: "12px 8px" })} role="status">{c.endMessage.text}</p>
      ) : (
        <div style={{ display: "flex", flexDirection: vertical ? "column" : "row", alignItems: "center", gap: c.gap, ...(c.style === "clasico" ? classicFrame(c) : {}) }}
          aria-live="off">
          {parts.map((p, i) => (
            <Fragmentish key={p.key}>
              {i > 0 && c.separators && <Separator c={c} vertical={vertical} />}
              <Unit c={c} unit={p.key} value={p.value} />
            </Fragmentish>
          ))}
        </div>
      )}
      {c.subtitle.show && c.subtitle.text && !finished && <p style={textCss(c.subtitle)}>{c.subtitle.text}</p>}
    </div>
  );
}

function Fragmentish({ children }: { children: ReactNode }) { return <>{children}</>; }

function classicFrame(c: CountdownConfig): CSSProperties {
  return { borderTop: `${Math.max(1, c.borderWidth)}px solid ${c.borderColor}`, borderBottom: `${Math.max(1, c.borderWidth)}px solid ${c.borderColor}`, padding: "14px 18px", outline: `1px solid ${withAlpha(c.borderColor, 0.25)}`, outlineOffset: 4 };
}

function Separator({ c, vertical }: { c: CountdownConfig; vertical: boolean }) {
  if (c.style === "minimalista") {
    return <span style={{ width: vertical ? 40 : 1, height: vertical ? 1 : c.numbers.size * 1.1, background: c.borderColor === "#FFFFFF" ? c.accentColor : c.accentColor, opacity: 0.5 }} />;
  }
  const blink = c.style === "digital";
  return (
    <span style={{ fontFamily: fontStack(c.numbers.font), fontSize: c.numbers.size * 0.8, color: c.style === "digital" ? c.labels.color : c.numbers.color, lineHeight: 1, marginTop: vertical ? 0 : -c.labels.size * 1.6, animation: blink ? "bocetinBlink 1s steps(2) infinite" : undefined, transform: vertical ? "rotate(90deg)" : undefined }}>
      :
      <style>{"@keyframes bocetinBlink{50%{opacity:.25}}"}</style>
    </span>
  );
}

function Unit({ c, unit, value }: { c: CountdownConfig; unit: UnitKey; value: number }) {
  const [one, many] = (UNIT_LABELS[c.lang] || UNIT_LABELS.es)[unit];
  const labelText = value === 1 ? one : many;
  const digits = unit === "days" ? String(value).padStart(2, "0") : String(value).padStart(2, "0");
  const n = c.numbers;
  const numStyle: CSSProperties = {
    fontFamily: fontStack(n.font), fontSize: n.size, color: n.color, fontWeight: n.bold ? 700 : 400, fontStyle: n.italic ? "italic" : "normal",
    letterSpacing: `${n.letterSpacing}px`, lineHeight: 1, fontVariantNumeric: "tabular-nums",
  };
  const label = (
    <span style={{ ...textCss(c.labels), textTransform: c.labels.uppercase ? "uppercase" : "none", lineHeight: 1.2, whiteSpace: "nowrap" }}>{labelText}</span>
  );
  const S = c.boxSize;
  const border = c.borderWidth > 0 ? `${c.borderWidth}px solid ${c.borderColor}` : "none";

  switch (c.style) {
    case "minimalista":
      return <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 8, minWidth: S * 0.8 }}><span style={numStyle}>{digits}</span>{label}</div>;

    case "clasico":
      return <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 6, minWidth: S * 0.8 }}><span style={numStyle}>{digits}</span>{label}</div>;

    case "recuadros":
      return (
        <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 10 }}>
          <div style={{ width: S, height: S * 1.05, background: c.boxColor, border, borderRadius: c.radius, display: "flex", alignItems: "center", justifyContent: "center", boxShadow: `0 14px 30px -14px ${withAlpha(c.accentColor, 0.55)}, inset 0 1px 0 #fff` }}>
            <span style={numStyle}>{digits}</span>
          </div>
          {label}
        </div>
      );

    case "ovalos":
      return (
        <div style={{ width: S * 0.95, height: S * 1.45, background: c.boxColor, border, borderRadius: 999, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 8, boxShadow: `0 16px 30px -18px ${withAlpha(c.accentColor, 0.6)}` }}>
          <span style={numStyle}>{digits}</span>{label}
        </div>
      );

    case "circulos": {
      const r = S / 2 - Math.max(2, c.borderWidth);
      const circ = 2 * Math.PI * r;
      const frac = Math.min(1, value / MAX_FOR_RING[unit]);
      return (
        <div style={{ position: "relative", width: S * 1.1, height: S * 1.1 }}>
          <svg width={S * 1.1} height={S * 1.1} viewBox={`0 0 ${S} ${S}`} style={{ position: "absolute", inset: 0 }}>
            <circle cx={S / 2} cy={S / 2} r={r} fill={c.boxColor} stroke={c.borderColor} strokeWidth={Math.max(1, c.borderWidth)} />
            <circle cx={S / 2} cy={S / 2} r={r} fill="none" stroke={c.accentColor} strokeWidth={Math.max(1, c.borderWidth)} strokeLinecap="round"
              strokeDasharray={`${circ * frac} ${circ}`} transform={`rotate(-90 ${S / 2} ${S / 2})`} style={{ transition: "stroke-dasharray .6s ease" }} />
          </svg>
          <div style={{ position: "absolute", inset: 0, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 4 }}>
            <span style={numStyle}>{digits}</span>{label}
          </div>
        </div>
      );
    }

    case "corazones":
      return (
        <div style={{ position: "relative", width: S * 1.3, height: S * 1.3 * (HEART_H / HEART_W) }}>
          <svg width="100%" height="100%" viewBox={`-4 -4 ${HEART_W + 8} ${HEART_H + 8}`} style={{ position: "absolute", inset: 0, overflow: "visible", filter: `drop-shadow(0 10px 14px ${withAlpha(c.accentColor, 0.35)})` }}>
            <path d={HEART_PATH} fill={c.boxColor} stroke={c.borderColor} strokeWidth={c.borderWidth} vectorEffect="non-scaling-stroke" />
          </svg>
          <div style={{ position: "absolute", left: 0, right: 0, top: "6%", bottom: "26%", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 3 }}>
            <span style={numStyle}>{digits}</span>{label}
          </div>
        </div>
      );

    case "digital":
      return (
        <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 8 }}>
          <div style={{ minWidth: S, padding: "14px 10px", background: c.boxColor, border, borderRadius: c.radius, boxShadow: `inset 0 0 18px ${withAlpha("#000000", 0.6)}, 0 12px 26px -14px ${withAlpha(c.boxColor, 0.9)}` }}>
            <span style={{ ...numStyle, textShadow: `0 0 8px ${withAlpha(c.accentColor, 0.9)}, 0 0 22px ${withAlpha(c.accentColor, 0.5)}` }}>{digits}</span>
          </div>
          {label}
        </div>
      );

    case "flip":
      return (
        <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 10 }}>
          <div style={{ display: "flex", gap: 4 }}>
            {digits.split("").map((d, i) => <FlipDigit key={i} digit={d} c={c} numStyle={numStyle} />)}
          </div>
          {label}
        </div>
      );

    case "metalico": {
      const [dk, md, lt, md2, hi] = getMetalStops(c.metal, c.customMetal);
      return (
        <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 10 }}>
          <div style={{ width: S, height: S * 1.05, borderRadius: c.radius, display: "flex", alignItems: "center", justifyContent: "center",
            background: `linear-gradient(135deg, ${md2} 0%, ${lt} 22%, ${md} 40%, ${hi} 50%, ${lt} 60%, ${md} 78%, ${dk} 100%)`,
            boxShadow: `inset 1px 1px 0 ${withAlpha("#FFFFFF", 0.7)}, inset -2px -2px 4px ${withAlpha(dk, 0.5)}, 0 14px 26px -14px ${withAlpha(dk, 0.9)}`,
            border: c.borderWidth ? border : undefined }}>
            <span style={{ ...numStyle, textShadow: `0 1px 0 ${withAlpha("#FFFFFF", 0.55)}, 0 -1px 0 ${withAlpha("#000000", 0.25)}` }}>{digits}</span>
          </div>
          {label}
        </div>
      );
    }

    case "romantico":
      return (
        <div style={{ minWidth: S, padding: "16px 10px 14px", borderRadius: c.radius, border, display: "flex", flexDirection: "column", alignItems: "center", gap: 6,
          background: `linear-gradient(180deg, ${c.boxColor} 0%, ${shade(c.accentColor, 0.55)} 100%)`, boxShadow: `0 16px 30px -18px ${withAlpha(c.accentColor, 0.9)}` }}>
          <svg width="14" height="12.6" viewBox={`0 0 ${HEART_W} ${HEART_H}`}><path d={HEART_PATH} fill={c.labels.color} /></svg>
          <span style={numStyle}>{digits}</span>
          {label}
        </div>
      );
  }
}

/** Tarjeta Flip Clock: la mitad superior cae al cambiar el número. */
function FlipDigit({ digit, c, numStyle }: { digit: string; c: CountdownConfig; numStyle: CSSProperties }) {
  const [shown, setShown] = useState(digit);
  const [prev, setPrev] = useState(digit);
  const [flipping, setFlipping] = useState(false);
  const timer = useRef<number | null>(null);
  useEffect(() => {
    if (digit === shown) return;
    setPrev(shown);
    setShown(digit);
    setFlipping(true);
    if (timer.current) clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setFlipping(false), 600);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [digit]);
  const w = c.boxSize * 0.55, h = c.boxSize * 0.95;
  const half = (content: string, top: boolean, extra?: CSSProperties): ReactNode => (
    <div style={{ position: "absolute", left: 0, right: 0, height: h / 2, overflow: "hidden", top: top ? 0 : h / 2, background: top ? shade(c.boxColor, 0.06) : c.boxColor,
      borderRadius: top ? `${c.radius}px ${c.radius}px 0 0` : `0 0 ${c.radius}px ${c.radius}px`, backfaceVisibility: "hidden", ...extra }}>
      <div style={{ position: "absolute", left: 0, right: 0, height: h, top: top ? 0 : -h / 2, display: "flex", alignItems: "center", justifyContent: "center" }}>
        <span style={numStyle}>{content}</span>
      </div>
    </div>
  );
  return (
    <div style={{ position: "relative", width: w, height: h, perspective: 300, borderRadius: c.radius, boxShadow: `0 12px 22px -12px ${withAlpha("#000000", 0.6)}` }}>
      {half(shown, true)}
      {half(flipping ? prev : shown, false)}
      {flipping && half(prev, true, { transformOrigin: "bottom center", animation: "bocetinFlipTop .3s ease-in forwards", zIndex: 2 })}
      {flipping && half(shown, false, { transformOrigin: "top center", transform: "rotateX(90deg)", animation: "bocetinFlipBottom .3s .3s ease-out forwards", zIndex: 2 })}
      <div style={{ position: "absolute", left: 0, right: 0, top: h / 2 - 0.5, height: 1, background: withAlpha("#000000", 0.35), zIndex: 3 }} />
      <style>{"@keyframes bocetinFlipTop{to{transform:rotateX(-90deg)}}@keyframes bocetinFlipBottom{to{transform:rotateX(0)}}"}</style>
    </div>
  );
}
