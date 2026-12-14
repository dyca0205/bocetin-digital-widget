import type { TextStyle } from "@/lib/types";
import type { Lang } from "@/lib/i18n";

export type CountdownStyle = "minimalista" | "recuadros" | "circulos" | "ovalos" | "corazones" | "clasico" | "digital" | "flip" | "metalico" | "romantico";
export type UnitKey = "days" | "hours" | "minutes" | "seconds";

export const COUNTDOWN_STYLES: { value: CountdownStyle; label: string }[] = [
  { value: "minimalista", label: "Minimalista" },
  { value: "recuadros", label: "Recuadros elegantes" },
  { value: "circulos", label: "Círculos" },
  { value: "ovalos", label: "Óvalos" },
  { value: "corazones", label: "Corazones" },
  { value: "clasico", label: "Clásico" },
  { value: "digital", label: "Reloj digital" },
  { value: "flip", label: "Flip Clock" },
  { value: "metalico", label: "Metálico" },
  { value: "romantico", label: "Romántico" },
];

export interface CountdownConfig {
  date: string;
  time: string;
  timeZone: string;
  lang: Lang;
  title: TextStyle & { text: string; show: boolean };
  subtitle: TextStyle & { text: string; show: boolean };
  endMessage: TextStyle & { text: string };
  numbers: TextStyle;
  labels: TextStyle & { uppercase: boolean };
  style: CountdownStyle;
  layout: "horizontal" | "vertical";
  units: Record<UnitKey, boolean>;
  boxColor: string;
  accentColor: string;
  borderColor: string;
  borderWidth: number;
  radius: number;
  boxSize: number;
  gap: number;
  separators: boolean;
  metal: string;
  customMetal: string;
  transparentBg: boolean;
  bgColor: string;
  padding: number;
  blockSpacing: number;
}

const t = { bold: false, italic: false, letterSpacing: 0 };

export const COUNTDOWN_DEFAULTS: CountdownConfig = {
  date: "2027-06-27",
  time: "16:00",
  timeZone: "America/Lima",
  lang: "es",
  title: { ...t, show: true, text: "Faltan", font: "Great Vibes", size: 46, color: "#85516A" },
  subtitle: { ...t, show: true, text: "para nuestro gran día", font: "Cormorant Garamond", size: 20, color: "#C889A0", italic: true },
  endMessage: { ...t, text: "¡Llegó el gran día!", font: "Great Vibes", size: 44, color: "#85516A" },
  numbers: { ...t, font: "Cormorant Garamond", size: 46, color: "#85516A", bold: true },
  labels: { ...t, font: "Jost", size: 11, color: "#C889A0", letterSpacing: 2.5, uppercase: true },
  style: "recuadros",
  layout: "horizontal",
  units: { days: true, hours: true, minutes: true, seconds: true },
  boxColor: "#FFFFFF",
  accentColor: "#C889A0",
  borderColor: "#EBC6D3",
  borderWidth: 1,
  radius: 18,
  boxSize: 92,
  gap: 14,
  separators: false,
  metal: "oro-rosa",
  customMetal: "#C889A0",
  transparentBg: false,
  bgColor: "#FCE8EF",
  padding: 28,
  blockSpacing: 14,
};

/** Ajustes sugeridos al elegir un estilo (la usuaria puede cambiarlos después). */
export const STYLE_PRESETS: Record<CountdownStyle, Partial<CountdownConfig> & { numbersPatch?: Partial<TextStyle>; labelsPatch?: Partial<TextStyle & { uppercase: boolean }> }> = {
  minimalista: { boxColor: "#FFFFFF", borderWidth: 0, separators: true, numbersPatch: { font: "Cormorant Garamond", color: "#85516A", size: 54, bold: false }, labelsPatch: { font: "Jost", color: "#C889A0", uppercase: true, size: 11, letterSpacing: 2.5 } },
  recuadros: { boxColor: "#FFFFFF", borderColor: "#EBC6D3", borderWidth: 1, radius: 18, separators: false, numbersPatch: { font: "Cormorant Garamond", color: "#85516A", size: 46, bold: true }, labelsPatch: { font: "Jost", color: "#C889A0", uppercase: true, size: 11, letterSpacing: 2.5 } },
  circulos: { boxColor: "#FFFFFF", borderColor: "#EBC6D3", accentColor: "#C889A0", borderWidth: 4, separators: false, numbersPatch: { font: "Playfair Display", color: "#85516A", size: 34, bold: false } },
  ovalos: { boxColor: "#FFFFFF", borderColor: "#C889A0", borderWidth: 1, separators: false, numbersPatch: { font: "Bodoni Moda", color: "#85516A", size: 38, bold: false } },
  corazones: { boxColor: "#FCE8EF", borderColor: "#C889A0", borderWidth: 2, separators: false, numbersPatch: { font: "Playfair Display", color: "#85516A", size: 30, bold: true } },
  clasico: { boxColor: "#FFFFFF", borderColor: "#85516A", borderWidth: 1, separators: true, numbersPatch: { font: "Cinzel", color: "#85516A", size: 44, bold: false }, labelsPatch: { font: "Cormorant Garamond", color: "#85516A" } },
  digital: { boxColor: "#2B1F26", accentColor: "#F7B6CC", borderColor: "#4A3540", borderWidth: 1, radius: 14, separators: true, numbersPatch: { font: "Orbitron", color: "#FCE8EF", size: 40, bold: true }, labelsPatch: { font: "Share Tech Mono", color: "#85516A", uppercase: true, letterSpacing: 2.5, size: 11 } },
  flip: { boxColor: "#3A2A33", accentColor: "#85516A", borderColor: "#1E151A", borderWidth: 0, radius: 10, separators: false, numbersPatch: { font: "Jost", color: "#FFFFFF", size: 46, bold: true }, labelsPatch: { font: "Jost", color: "#85516A" } },
  metalico: { metal: "oro-rosa", borderWidth: 0, radius: 16, separators: false, numbersPatch: { font: "Cinzel", color: "#5E3446", size: 40, bold: true } },
  romantico: { boxColor: "#FFFFFF", accentColor: "#EBC6D3", borderColor: "#EBC6D3", borderWidth: 1, radius: 28, separators: false, numbersPatch: { font: "Playfair Display", color: "#85516A", size: 40, italic: true, bold: false }, labelsPatch: { font: "Great Vibes", color: "#C889A0", size: 20, letterSpacing: 0, uppercase: false } },
};

export const UNIT_LABELS: Record<Lang, Record<UnitKey, [string, string]>> = {
  es: { days: ["día", "días"], hours: ["hora", "horas"], minutes: ["minuto", "minutos"], seconds: ["segundo", "segundos"] },
  en: { days: ["day", "days"], hours: ["hour", "hours"], minutes: ["minute", "minutes"], seconds: ["second", "seconds"] },
  pt: { days: ["dia", "dias"], hours: ["hora", "horas"], minutes: ["minuto", "minutos"], seconds: ["segundo", "segundos"] },
  fr: { days: ["jour", "jours"], hours: ["heure", "heures"], minutes: ["minute", "minutes"], seconds: ["seconde", "secondes"] },
  it: { days: ["giorno", "giorni"], hours: ["ora", "ore"], minutes: ["minuto", "minuti"], seconds: ["secondo", "secondi"] },
};

export const UNIT_SECONDS: Record<UnitKey, number> = { days: 86400, hours: 3600, minutes: 60, seconds: 1 };
export const UNIT_ORDER: UnitKey[] = ["days", "hours", "minutes", "seconds"];

function tzOffsetMs(ts: number, timeZone: string): number {
  const dtf = new Intl.DateTimeFormat("en-US", {
    timeZone, hourCycle: "h23", year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", second: "2-digit",
  });
  const p: Record<string, number> = {};
  for (const part of dtf.formatToParts(new Date(ts))) if (part.type !== "literal") p[part.type] = parseInt(part.value, 10);
  const asUtc = Date.UTC(p.year, p.month - 1, p.day, p.hour % 24, p.minute, p.second);
  return asUtc - Math.floor(ts / 1000) * 1000;
}

/** Convierte fecha y hora "de pared" en una zona horaria a un instante UTC. */
export function zonedTimeToUtc(date: string, time: string, timeZone: string): number {
  const [y, m, d] = (date || "2027-06-27").split("-").map(Number);
  const [hh, mm] = (time || "00:00").split(":").map(Number);
  const local = Date.UTC(y, (m || 1) - 1, d || 1, hh || 0, mm || 0, 0);
  try {
    const first = local - tzOffsetMs(local, timeZone);
    return local - tzOffsetMs(first, timeZone);
  } catch {
    return local;
  }
}

/** Reparte los segundos restantes entre las unidades visibles (nunca negativo). */
export function splitRemaining(totalSeconds: number, units: Record<UnitKey, boolean>): { key: UnitKey; value: number }[] {
  let rem = Math.max(0, Math.floor(totalSeconds));
  const visible = UNIT_ORDER.filter((u) => units[u]);
  const list = visible.length ? visible : (["seconds"] as UnitKey[]);
  return list.map((key) => {
    const value = Math.floor(rem / UNIT_SECONDS[key]);
    rem -= value * UNIT_SECONDS[key];
    return { key, value };
  });
}

export const COMMON_TIMEZONES = [
  "America/Lima", "America/Bogota", "America/Guayaquil", "America/La_Paz", "America/Santiago", "America/Argentina/Buenos_Aires",
  "America/Montevideo", "America/Asuncion", "America/Caracas", "America/Mexico_City", "America/Panama", "America/Costa_Rica",
  "America/Guatemala", "America/Santo_Domingo", "America/Puerto_Rico", "America/Sao_Paulo", "America/New_York", "America/Chicago",
  "America/Denver", "America/Los_Angeles", "Europe/Madrid", "Europe/London", "Europe/Paris", "Europe/Rome", "UTC",
];
