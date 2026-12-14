import type { TextStyle } from "@/lib/types";

export type EngraveStyle = "grabado" | "profundo" | "relieve" | "esmaltado";
export type LocketMetal = "plata" | "oro" | "oro-rosa" | "champagne" | "personalizado";

export interface PhotoSettings {
  url: string;
  zoom: number;
  x: number;
  y: number;
  rotation: number;
  brightness: number;
  contrast: number;
  grayscale: boolean;
}

export interface LocketConfig {
  metal: LocketMetal;
  customMetal: string;
  polish: number; // 0 = satinado, 1 = espejo
  inscription: { show: boolean; text: string; font: string; color: string; size: number; x: number; y: number; rotation: number; letterSpacing: number; bold: boolean; italic: boolean; style: EngraveStyle };
  photoLeft: PhotoSettings;
  photoRight: PhotoSettings;
  size: number;
  speed: number;
  frameThickness: number;
  openAngle: number;
  instructions: TextStyle & { text: string; show: boolean };
  transparentBg: boolean;
  bgColor: string;
  padding: number;
}

const photo: PhotoSettings = { url: "", zoom: 1, x: 0, y: 0, rotation: 0, brightness: 1, contrast: 1, grayscale: false };

export const LOCKET_DEFAULTS: LocketConfig = {
  metal: "plata",
  customMetal: "#C889A0",
  polish: 0.85,
  inscription: { show: true, text: "familia", font: "Great Vibes", color: "#5A5560", size: 62, x: 0, y: 0, rotation: -8, letterSpacing: 0, bold: false, italic: false, style: "grabado" },
  photoLeft: { ...photo },
  photoRight: { ...photo },
  size: 300,
  speed: 1.2,
  frameThickness: 14,
  openAngle: 172,
  instructions: { show: true, text: "Toca el medallón para abrirlo", font: "Cormorant Garamond", size: 17, color: "#85516A", bold: false, italic: true, letterSpacing: 0.5 },
  transparentBg: false,
  bgColor: "#FCE8EF",
  padding: 16,
};

export const LOCKET_METALS: { value: LocketMetal; label: string; color: string }[] = [
  { value: "plata", label: "Plata pulida", color: "#DCDDE1" },
  { value: "oro", label: "Oro", color: "#E8BE57" },
  { value: "oro-rosa", label: "Oro rosa", color: "#E8A994" },
  { value: "champagne", label: "Champagne", color: "#E6D2AA" },
  { value: "personalizado", label: "Personalizado", color: "#C889A0" },
];
