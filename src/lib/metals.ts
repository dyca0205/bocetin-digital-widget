import { shade } from "./color";

/** [oscuro, medio, claro, medio2, brillo] */
export type MetalStops = [string, string, string, string, string];

export interface MetalDef { key: string; label: string; stops: MetalStops }

export const METALS: MetalDef[] = [
  { key: "oro", label: "Oro", stops: ["#7A5A12", "#C9A038", "#F6E3A0", "#B08A2C", "#FFF6D2"] },
  { key: "plata", label: "Plata", stops: ["#6E7177", "#B9BDC4", "#F3F5F8", "#979BA3", "#FFFFFF"] },
  { key: "oro-rosa", label: "Oro rosa", stops: ["#8E5146", "#D29A8C", "#F6D5CB", "#B47668", "#FFF1EC"] },
  { key: "champagne", label: "Champagne", stops: ["#8F7650", "#DCC59A", "#F8EDD6", "#BFA57A", "#FFFBF2"] },
  { key: "oro-antiguo", label: "Oro antiguo", stops: ["#4F3D16", "#9C7D36", "#D6BC74", "#765F25", "#EEDFA6"] },
  { key: "cobre", label: "Cobre", stops: ["#5E2B12", "#B0613A", "#EBA67C", "#8A4523", "#FFD6B9"] },
  { key: "pewter", label: "Pewter", stops: ["#4A4D51", "#878B90", "#C6C9CC", "#686C71", "#E9EBED"] },
  { key: "gunmetal", label: "Gunmetal", stops: ["#1F2226", "#4C5157", "#8A9097", "#363A3F", "#C5CACF"] },
  { key: "negro", label: "Negro", stops: ["#060607", "#232326", "#55555B", "#141416", "#9C9CA4"] },
  { key: "azul-empolvado", label: "Azul empolvado", stops: ["#4F6680", "#9AAFC5", "#DCE7F2", "#7A90A8", "#F4F8FD"] },
  { key: "verde-salvia", label: "Verde salvia", stops: ["#53624B", "#98AA8E", "#D8E2D2", "#788A6F", "#F0F5ED"] },
  { key: "piedra", label: "Piedra", stops: ["#5E5850", "#A39B90", "#DAD4CB", "#857D72", "#F2EEE8"] },
];

export function metalFromHex(hex: string): MetalStops {
  return [shade(hex, -0.55), shade(hex, -0.1), shade(hex, 0.55), shade(hex, -0.3), shade(hex, 0.85)];
}

export function getMetalStops(key: string, customHex?: string): MetalStops {
  if (key === "personalizado" && customHex) return metalFromHex(customHex);
  return (METALS.find((m) => m.key === key) || METALS[0]).stops;
}
