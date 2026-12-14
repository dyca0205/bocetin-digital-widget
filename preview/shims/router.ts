// Enrutador en memoria para la vista previa (sustituye a next/navigation y next/link).
type L = () => void;
let path = "/";
const subs = new Set<L>();
export const routerStore = {
  get: () => path,
  set: (p: string) => { path = p; subs.forEach((f) => f()); window.scrollTo(0, 0); },
  sub: (f: L) => { subs.add(f); return () => { subs.delete(f); }; },
};
