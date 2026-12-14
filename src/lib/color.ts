export const HEX_RE = /^#([0-9a-f]{6})$/i;

export function normalizeHex(v: string): string | null {
  let s = v.trim();
  if (!s.startsWith("#")) s = "#" + s;
  if (/^#([0-9a-f]{3})$/i.test(s)) s = "#" + s.slice(1).split("").map((c) => c + c).join("");
  return HEX_RE.test(s) ? s.toUpperCase() : null;
}

export function hexToRgb(hex: string): [number, number, number] {
  const h = (normalizeHex(hex) || "#000000").slice(1);
  return [parseInt(h.slice(0, 2), 16), parseInt(h.slice(2, 4), 16), parseInt(h.slice(4, 6), 16)];
}

export function rgbToHex(r: number, g: number, b: number) {
  const c = (n: number) => Math.max(0, Math.min(255, Math.round(n))).toString(16).padStart(2, "0");
  return ("#" + c(r) + c(g) + c(b)).toUpperCase();
}

/** Mezcla un color con blanco (t>0) o negro (t<0). */
export function shade(hex: string, t: number) {
  const [r, g, b] = hexToRgb(hex);
  const target = t > 0 ? 255 : 0;
  const k = Math.abs(t);
  return rgbToHex(r + (target - r) * k, g + (target - g) * k, b + (target - b) * k);
}

export function withAlpha(hex: string, a: number) {
  const [r, g, b] = hexToRgb(hex);
  return `rgba(${r},${g},${b},${a})`;
}
