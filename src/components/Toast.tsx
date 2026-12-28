"use client";
import { useCallback, useState } from "react";

export function useToast() {
  const [msg, setMsg] = useState<{ text: string; kind: "ok" | "error"; id: number } | null>(null);
  const show = useCallback((text: string, kind: "ok" | "error" = "ok") => {
    const id = Date.now();
    setMsg({ text, kind, id });
    setTimeout(() => setMsg((m) => (m?.id === id ? null : m)), 3200);
  }, []);
  const node = msg ? (
    <div role="status" className={`fixed bottom-24 left-1/2 z-50 -translate-x-1/2 rounded-full px-5 py-3 text-sm shadow-card ${msg.kind === "ok" ? "bg-borgona text-white" : "bg-red-500 text-white"}`}>
      {msg.text}
    </div>
  ) : null;
  return { show, node };
}
