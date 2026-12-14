"use client";
import type { WidgetType } from "@/lib/types";
import ScratchWidget from "./scratch/ScratchWidget";
import CountdownWidget from "./countdown/CountdownWidget";
import LocketWidget from "./locket/LocketWidget";
import { normalizeConfig } from "./registry";

export interface RendererControls { resetKey?: number; revealKey?: number; forceOpen?: boolean }

export default function WidgetRenderer({ type, config, controls }: { type: WidgetType; config: unknown; controls?: RendererControls }) {
  const cfg = normalizeConfig(type, config);
  if (type === "raspa") return <ScratchWidget config={cfg} resetKey={controls?.resetKey} revealKey={controls?.revealKey} />;
  if (type === "locket") return <LocketWidget config={cfg} forceOpen={controls?.forceOpen} />;
  return <CountdownWidget config={cfg} />;
}
