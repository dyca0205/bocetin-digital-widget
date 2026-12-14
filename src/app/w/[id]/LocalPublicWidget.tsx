"use client";
import { useEffect, useState } from "react";
import { getStore } from "@/lib/store";
import type { WidgetRecord } from "@/lib/types";
import PublicWidgetView from "./PublicWidgetView";

/** Modo local (sin Supabase): el widget solo existe en este navegador. */
export default function LocalPublicWidget({ publicId }: { publicId: string }) {
  const [w, setW] = useState<WidgetRecord | null | undefined>(undefined);
  useEffect(() => { getStore().getPublished(publicId).then(setW).catch(() => setW(null)); }, [publicId]);
  if (w === undefined) return null;
  if (!w) return <div className="bocetin-embed flex h-screen items-center justify-center p-6 text-center font-serif text-lg text-borgona">Este widget no está disponible.</div>;
  return <PublicWidgetView type={w.type} config={w.config} />;
}
