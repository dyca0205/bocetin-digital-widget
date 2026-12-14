"use client";
import { useCallback, useRef, useState } from "react";

/** Historial con deshacer/rehacer. Cambios seguidos (p. ej. arrastrar un deslizador) se agrupan. */
export function useHistory<T>(initial: T) {
  const [state, setState] = useState({ past: [] as T[], present: initial, future: [] as T[] });
  const lastPush = useRef(0);

  const set = useCallback((next: T | ((p: T) => T)) => {
    setState((s) => {
      const value = typeof next === "function" ? (next as (p: T) => T)(s.present) : next;
      if (value === s.present) return s;
      const now = Date.now();
      const coalesce = now - lastPush.current < 450 && s.past.length > 0;
      lastPush.current = now;
      return { past: coalesce ? s.past : [...s.past, s.present].slice(-100), present: value, future: [] };
    });
  }, []);

  const undo = useCallback(() => setState((s) => {
    if (!s.past.length) return s;
    lastPush.current = 0;
    return { past: s.past.slice(0, -1), present: s.past[s.past.length - 1], future: [s.present, ...s.future] };
  }), []);

  const redo = useCallback(() => setState((s) => {
    if (!s.future.length) return s;
    lastPush.current = 0;
    return { past: [...s.past, s.present], present: s.future[0], future: s.future.slice(1) };
  }), []);

  const reset = useCallback((value: T) => { lastPush.current = 0; setState({ past: [], present: value, future: [] }); }, []);

  return { value: state.present, set, undo, redo, reset, canUndo: state.past.length > 0, canRedo: state.future.length > 0 };
}
