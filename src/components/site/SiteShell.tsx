import type { ReactNode } from "react";
import { AuthProvider } from "@/components/AuthProvider";
import SiteNav from "@/components/SiteNav";
import type { SiteData } from "@/lib/site";
import SiteFooter from "./SiteFooter";
import { SiteProvider } from "./SiteProvider";

const UI_FONTS = "https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,400;0,500;0,600;0,700;1,400&family=Jost:wght@300;400;500;600&display=swap";

export default function SiteShell({ initial, children }: { initial: SiteData; children: ReactNode }) {
  return (
    <AuthProvider>
      <SiteProvider initial={initial}>
        <link rel="stylesheet" href={UI_FONTS} precedence="default" />
        <SiteNav />
        <main className="min-h-[calc(100vh-4rem)]">{children}</main>
        <SiteFooter />
      </SiteProvider>
    </AuthProvider>
  );
}
