/** Combina la configuración guardada con los valores predeterminados (compatibilidad futura). */
export function deepMerge<T>(defaults: T, saved: unknown): T {
  if (saved === null || saved === undefined) return structuredClone(defaults);
  if (typeof defaults !== "object" || defaults === null || Array.isArray(defaults)) {
    return (typeof saved === typeof defaults ? saved : defaults) as T;
  }
  if (typeof saved !== "object" || Array.isArray(saved)) return structuredClone(defaults);
  const out: any = {};
  for (const k of Object.keys(defaults as any)) out[k] = deepMerge((defaults as any)[k], (saved as any)[k]);
  return out as T;
}
