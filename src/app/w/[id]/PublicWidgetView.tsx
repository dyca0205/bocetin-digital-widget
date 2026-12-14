"use client";
import WidgetRenderer from "@/widgets/WidgetRenderer";
import { FitBox } from "@/widgets/shared";
import type { WidgetType } from "@/lib/types";

/** Vista pública: solo el widget, sin interfaz, ajustado al tamaño del iframe. */
export default function PublicWidgetView({ type, config }: { type: WidgetType; config: unknown }) {
  return (
    <div className="bocetin-embed" style={{ position: "fixed", inset: 0, overflow: "hidden" }}>
      <FitBox mode="contain" maxScale={3}>
        <WidgetRenderer type={type} config={config} />
      </FitBox>
    </div>
  );
}
