import { AuthProvider } from "@/components/AuthProvider";
import SiteNav from "@/components/SiteNav";

const UI_FONTS = "https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,400;0,500;0,600;0,700;1,400&family=Jost:wght@300;400;500;600&display=swap";

export default function SiteLayout({ children }: { children: React.ReactNode }) {
  return (
    <AuthProvider>
      <link rel="stylesheet" href={UI_FONTS} precedence="default" />
      <SiteNav />
      <main className="min-h-[calc(100vh-4rem)]">{children}</main>
      <footer className="border-t border-rosa-200/60 bg-white/60 py-8 text-center text-xs tracking-wide text-borgona/60">
        BOCETIN DIGITAL WIDGET · Widgets interactivos para invitaciones digitales
      </footer>
    </AuthProvider>
  );
}
