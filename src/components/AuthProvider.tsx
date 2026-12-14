"use client";
import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { getStore, type WidgetStore } from "@/lib/store";
import type { AppUser } from "@/lib/types";

interface Ctx { user: AppUser | null; loading: boolean; store: WidgetStore }
const AuthCtx = createContext<Ctx | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [store] = useState(() => getStore());
  const [user, setUser] = useState<AppUser | null>(null);
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    let alive = true;
    store.getUser().then((u) => { if (alive) { setUser(u); setLoading(false); } });
    const off = store.onAuthChange((u) => setUser(u));
    return () => { alive = false; off(); };
  }, [store]);
  return <AuthCtx.Provider value={{ user, loading, store }}>{children}</AuthCtx.Provider>;
}

export function useAuth() {
  const c = useContext(AuthCtx);
  if (!c) throw new Error("useAuth fuera de AuthProvider");
  return c;
}
