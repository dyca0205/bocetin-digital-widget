import type { AnchorHTMLAttributes, ReactNode } from "react";
import { routerStore } from "./router";

export default function Link({ href, children, onClick, ...rest }: AnchorHTMLAttributes<HTMLAnchorElement> & { href: string; children?: ReactNode }) {
  return (
    <a href={href} {...rest} onClick={(e) => { e.preventDefault(); onClick?.(e); routerStore.set(href); }}>{children}</a>
  );
}
