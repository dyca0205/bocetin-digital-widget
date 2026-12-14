import WidgetCard from "@/components/WidgetCard";
import { WIDGET_TYPES } from "@/widgets/registry";

export const metadata = { title: "Todos los widgets" };

export default function AllWidgetsPage() {
  return (
    <div className="mx-auto max-w-7xl px-6 py-14">
      <header className="mb-10 text-center">
        <p className="text-[11px] uppercase tracking-[0.4em] text-palo">Catálogo</p>
        <h1 className="mt-2 font-serif text-5xl font-semibold">Todos los widgets</h1>
        <p className="mx-auto mt-3 max-w-lg text-borgona/70">Elige un widget y pulsa PERSONALIZAR para crear tu propia versión. Puedes interactuar con las vistas previas.</p>
      </header>
      <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-3">
        {WIDGET_TYPES.map((t, i) => <WidgetCard key={t} type={t} index={i} />)}
      </div>
    </div>
  );
}
