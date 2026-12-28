import { createRoot } from "react-dom/client";
import { useSyncExternalStore } from "react";
import "../src/app/globals.css";
import { routerStore } from "./shims/router";
import SiteShell from "../src/components/site/SiteShell";
import HomePage from "../src/components/site/HomeView";
import ProductsView from "../src/components/site/ProductsView";
import ProductView from "../src/components/site/ProductView";
import CoursesView from "../src/components/site/CoursesView";
import TermsView from "../src/components/site/TermsView";
import AdminView from "../src/components/admin/AdminView";
import { DEFAULT_SITE } from "../src/lib/site";
import AllWidgetsPage from "../src/app/(site)/widgets/page";
import MyWidgetsPage from "../src/app/(site)/mis-widgets/page";
import CanvaHelpPage from "../src/app/(site)/ayuda-canva/page";
import EditorPage from "../src/app/(site)/editor/page";
import LoginPage from "../src/app/(site)/entrar/page";
import LocalPublicWidget from "../src/app/w/[id]/LocalPublicWidget";

function App() {
  const full = useSyncExternalStore(routerStore.sub, routerStore.get, routerStore.get);
  const path = full.split("?")[0];
  const w = /^\/w\/(.+)$/.exec(path);
  if (w) {
    return (
      <div>
        <button onClick={() => routerStore.set("/mis-widgets")} style={{ position: "fixed", top: 10, left: 10, zIndex: 50 }} className="btn-secondary text-xs">← Volver a la plataforma</button>
        <div style={{ height: "100vh" }}><LocalPublicWidget publicId={w[1]} /></div>
      </div>
    );
  }
  const product = /^\/productos\/([a-z0-9-]+)$/.exec(path);
  const page =
    product ? <ProductView id={product[1]} /> :
    path === "/productos" ? <ProductsView /> :
    path === "/cursos" ? <CoursesView /> :
    path === "/condiciones" ? <TermsView /> :
    path === "/admin" ? <AdminView /> :
    path === "/widgets" ? <AllWidgetsPage /> :
    path === "/mis-widgets" ? <MyWidgetsPage /> :
    path === "/ayuda-canva" ? <CanvaHelpPage /> :
    path === "/editor" ? <EditorPage /> :
    path === "/entrar" ? <LoginPage /> :
    <HomePage />;
  return (
    <SiteShell initial={DEFAULT_SITE}>
      <div className="fixed bottom-3 left-3 z-50 max-w-xs rounded-2xl bg-borgona/95 px-4 py-2 text-[11px] leading-snug text-white shadow-card">
        Vista previa en vivo · los widgets se guardan en este navegador. Los enlaces públicos para Canva se activan al desplegar en Vercel.
      </div>
      {page}
    </SiteShell>
  );
}

createRoot(document.getElementById("root")!).render(<App />);
