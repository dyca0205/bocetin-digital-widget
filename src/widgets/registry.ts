import type { WidgetType } from "@/lib/types";
import { deepMerge } from "@/lib/merge";
import { SCRATCH_DEFAULTS, type ScratchConfig } from "./scratch/config";
import { LOCKET_DEFAULTS, type LocketConfig } from "./locket/config";
import { COUNTDOWN_DEFAULTS, type CountdownConfig } from "./countdown/config";

export const DEFAULTS: Record<WidgetType, any> = {
  raspa: SCRATCH_DEFAULTS,
  locket: LOCKET_DEFAULTS,
  countdown: COUNTDOWN_DEFAULTS,
};

export const WIDGET_TYPES: WidgetType[] = ["raspa", "locket", "countdown"];

export function isWidgetType(t: unknown): t is WidgetType {
  return t === "raspa" || t === "locket" || t === "countdown";
}

export function normalizeConfig(type: WidgetType, cfg: unknown) {
  return deepMerge(DEFAULTS[type], cfg);
}

/** Tamaño natural aproximado del widget (para oEmbed / Iframely). */
export function embedSize(type: WidgetType, cfgRaw: unknown): { width: number; height: number } {
  if (type === "raspa") {
    const c = normalizeConfig("raspa", cfgRaw) as ScratchConfig;
    const width = c.heartSize * 3 + c.gap * 2 + c.padding * 2;
    let height = c.padding * 2 + c.heartSize * 0.9;
    const blocks: number[] = [];
    if (c.title.show) blocks.push(c.title.size * 1.2);
    if (c.subtitle.show) blocks.push(c.subtitle.size * 2.4);
    if (c.decorHeart) blocks.push(c.decorSize);
    if (c.hint.show) blocks.push(c.hint.size * 1.3);
    height += blocks.reduce((a, b) => a + b + c.blockSpacing, 0);
    return { width: Math.round(width), height: Math.round(height) };
  }
  if (type === "locket") {
    const c = normalizeConfig("locket", cfgRaw) as LocketConfig;
    return { width: Math.round(c.size * 2 + c.padding * 2), height: Math.round(c.size + c.padding * 2 + (c.instructions.show ? c.instructions.size * 1.6 : 0)) };
  }
  const c = normalizeConfig("countdown", cfgRaw) as CountdownConfig;
  const n = Object.values(c.units).filter(Boolean).length || 1;
  const unitW = c.boxSize * 1.15;
  const vertical = c.layout === "vertical";
  const width = vertical ? unitW + c.padding * 2 + 40 : n * unitW + (n - 1) * c.gap + c.padding * 2;
  const unitH = c.boxSize * 1.5;
  const height = c.padding * 2 + (vertical ? n * unitH + (n - 1) * c.gap : unitH) + (c.title.show ? c.title.size * 1.3 : 0) + (c.subtitle.show ? c.subtitle.size * 1.4 : 0) + c.blockSpacing * 2;
  return { width: Math.round(Math.max(260, width)), height: Math.round(height) };
}
