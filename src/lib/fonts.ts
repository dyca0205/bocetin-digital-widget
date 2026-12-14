export interface FontDef { family: string; label: string; weights: string; kind: "serif" | "sans" | "script" | "display" | "mono" }

export const FONTS: FontDef[] = [
  { family: "Playfair Display", label: "Playfair Display", weights: "ital,wght@0,400;0,600;0,700;1,400;1,700", kind: "serif" },
  { family: "Cormorant Garamond", label: "Cormorant Garamond", weights: "ital,wght@0,400;0,600;0,700;1,400;1,700", kind: "serif" },
  { family: "Cinzel", label: "Cinzel", weights: "wght@400;600;700", kind: "display" },
  { family: "Bodoni Moda", label: "Bodoni Moda", weights: "ital,wght@0,400;0,700;1,400;1,700", kind: "serif" },
  { family: "EB Garamond", label: "EB Garamond", weights: "ital,wght@0,400;0,700;1,400;1,700", kind: "serif" },
  { family: "Libre Baskerville", label: "Libre Baskerville", weights: "ital,wght@0,400;0,700;1,400", kind: "serif" },
  { family: "Lora", label: "Lora", weights: "ital,wght@0,400;0,700;1,400;1,700", kind: "serif" },
  { family: "Italiana", label: "Italiana", weights: "wght@400", kind: "display" },
  { family: "Montserrat", label: "Montserrat", weights: "ital,wght@0,300;0,400;0,600;0,700;1,400;1,700", kind: "sans" },
  { family: "Poppins", label: "Poppins", weights: "ital,wght@0,300;0,400;0,600;0,700;1,400;1,700", kind: "sans" },
  { family: "Jost", label: "Jost", weights: "ital,wght@0,300;0,400;0,600;0,700;1,400;1,700", kind: "sans" },
  { family: "Josefin Sans", label: "Josefin Sans", weights: "ital,wght@0,300;0,400;0,700;1,400;1,700", kind: "sans" },
  { family: "Great Vibes", label: "Great Vibes", weights: "wght@400", kind: "script" },
  { family: "Parisienne", label: "Parisienne", weights: "wght@400", kind: "script" },
  { family: "Allura", label: "Allura", weights: "wght@400", kind: "script" },
  { family: "Pinyon Script", label: "Pinyon Script", weights: "wght@400", kind: "script" },
  { family: "Alex Brush", label: "Alex Brush", weights: "wght@400", kind: "script" },
  { family: "Dancing Script", label: "Dancing Script", weights: "wght@400;700", kind: "script" },
  { family: "Orbitron", label: "Orbitron (digital)", weights: "wght@400;700", kind: "mono" },
  { family: "Share Tech Mono", label: "Share Tech Mono", weights: "wght@400", kind: "mono" },
];

export function googleFontsHref(families: string[]): string | null {
  const defs = Array.from(new Set(families))
    .map((f) => FONTS.find((d) => d.family === f))
    .filter(Boolean) as FontDef[];
  if (!defs.length) return null;
  const q = defs.map((d) => `family=${d.family.replace(/ /g, "+")}:${d.weights}`).join("&");
  return `https://fonts.googleapis.com/css2?${q}&display=swap`;
}

export const fontStack = (family: string) => {
  const d = FONTS.find((f) => f.family === family);
  const fallback = d?.kind === "script" ? "cursive" : d?.kind === "sans" ? "sans-serif" : d?.kind === "mono" ? "monospace" : "serif";
  return `"${family}", ${fallback}`;
};
