"use client";
import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import type { SiteData } from "@/lib/site";
import { getSiteStore } from "@/lib/siteStore";

interface Ctx extends SiteData { refresh: () => Promise<void> }
const SiteCtx = createContext<Ctx | null>(null);

/** Contenido público del sitio. En modo local aplica encima los cambios guardados en este navegador. */
export function SiteProvider({ initial, children }: { initial: SiteData; children: ReactNode }) {
  const [data, setData] = useState(initial);
  const refresh = useCallback(async () => { setData(await getSiteStore().load()); }, []);
  useEffect(() => { if (getSiteStore().mode === "local") void refresh(); }, [refresh]);
  const value = useMemo(() => ({ ...data, products: data.products.filter((p) => p.is_published), refresh }), [data, refresh]);
  return <SiteCtx.Provider value={value}>{children}</SiteCtx.Provider>;
}

export function useSite() {
  const c = useContext(SiteCtx);
  if (!c) throw new Error("useSite fuera de SiteProvider");
  return c;
}
