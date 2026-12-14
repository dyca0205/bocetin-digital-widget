import { useSyncExternalStore } from "react";
import { routerStore } from "./router";

const usePath = () => useSyncExternalStore(routerStore.sub, routerStore.get, routerStore.get);

export function usePathname() { return usePath().split("?")[0]; }
export function useSearchParams() { const p = usePath(); return new URLSearchParams(p.split("?")[1] || ""); }
export function useRouter() {
  return { push: (h: string) => routerStore.set(h), replace: (h: string) => routerStore.set(h), back: () => routerStore.set("/"), refresh: () => {} };
}
export function notFound() { throw new Error("not found"); }
