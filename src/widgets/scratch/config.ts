import type { TextStyle } from "@/lib/types";
import { MONTHS, parseISODate, type Lang } from "@/lib/i18n";

export type DayFormat = "d" | "dd";
export type MonthFormat = "long" | "short" | "number" | "roman";
export type YearFormat = "yyyy" | "yy";
export type CaseFormat = "upper" | "capital" | "lower";
export type Texture = "cepillado" | "pulido" | "satinado" | "martillado" | "brillos" | "foil";

export interface ScratchConfig {
  date: string;
  dayFormat: DayFormat;
  monthFormat: MonthFormat;
  yearFormat: YearFormat;
  monthCase: CaseFormat;
  lang: Lang;
  title: TextStyle & { text: string; show: boolean };
  subtitle: TextStyle & { text: string; show: boolean };
  dateText: TextStyle;
  hint: TextStyle & { text: string; show: boolean };
  metal: string;
  customMetal: string;
  texture: Texture;
  heartSize: number;
  gap: number;
  innerColor: string;
  strokeColor: string;
  strokeWidth: number;
  brushSize: number;
  autoReveal: number; // % raspado a partir del cual se completa solo (0 = nunca)
  decorHeart: boolean;
  decorColor: string;
  decorSize: number;
  transparentBg: boolean;
  bgColor: string;
  blockSpacing: number;
  padding: number;
}

const base = { bold: false, italic: false, letterSpacing: 0 };

export const SCRATCH_DEFAULTS: ScratchConfig = {
  date: "2027-06-27",
  dayFormat: "dd",
  monthFormat: "long",
  yearFormat: "yyyy",
  monthCase: "upper",
  lang: "es",
  title: { ...base, show: true, text: "Guarda la fecha", font: "Great Vibes", size: 44, color: "#85516A" },
  subtitle: { ...base, show: true, text: "Raspa los corazones para descubrir el gran día", font: "Cormorant Garamond", size: 18, color: "#C889A0", italic: true },
  dateText: { ...base, font: "Cinzel", size: 26, color: "#85516A", bold: true, letterSpacing: 1 },
  hint: { ...base, show: false, text: "Raspa con tu dedo", font: "Montserrat", size: 12, color: "#C889A0", letterSpacing: 2 },
  metal: "oro-rosa",
  customMetal: "#C889A0",
  texture: "cepillado",
  heartSize: 130,
  gap: 18,
  innerColor: "#FCE8EF",
  strokeColor: "#C889A0",
  strokeWidth: 2,
  brushSize: 22,
  autoReveal: 70,
  decorHeart: true,
  decorColor: "#C889A0",
  decorSize: 16,
  transparentBg: false,
  bgColor: "#FFFFFF",
  blockSpacing: 14,
  padding: 24,
};

function applyCase(s: string, c: CaseFormat) {
  if (c === "upper") return s.toLocaleUpperCase();
  if (c === "lower") return s.toLocaleLowerCase();
  return s.charAt(0).toLocaleUpperCase() + s.slice(1).toLocaleLowerCase();
}

const ROMAN = ["I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX", "X", "XI", "XII"];

export function formatDateParts(c: Pick<ScratchConfig, "date" | "dayFormat" | "monthFormat" | "yearFormat" | "monthCase" | "lang">): [string, string, string] {
  const { y, m, d } = parseISODate(c.date);
  const day = c.dayFormat === "dd" ? String(d).padStart(2, "0") : String(d);
  const name = (MONTHS[c.lang] || MONTHS.es)[m - 1] || "";
  let month: string;
  switch (c.monthFormat) {
    case "short": month = applyCase(name.slice(0, 3), c.monthCase); break;
    case "number": month = String(m).padStart(2, "0"); break;
    case "roman": month = ROMAN[m - 1]; break;
    default: month = applyCase(name, c.monthCase);
  }
  const year = c.yearFormat === "yy" ? String(y).slice(-2) : String(y);
  return [day, month, year];
}
