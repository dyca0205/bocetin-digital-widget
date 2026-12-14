export type WidgetType = "raspa" | "locket" | "countdown";

export interface TextStyle {
  font: string;
  size: number;
  color: string;
  bold: boolean;
  italic: boolean;
  letterSpacing: number;
}

export interface WidgetRecord<C = any> {
  id: string;
  public_id: string;
  type: WidgetType;
  name: string;
  config: C;
  is_published: boolean;
  created_at: string;
  updated_at: string;
}

export interface AppUser {
  id: string;
  email: string;
}

export const WIDGET_LABELS: Record<WidgetType, string> = {
  raspa: "Raspa Raspa",
  locket: "Heart Locket",
  countdown: "Countdown",
};

export const WIDGET_DESCRIPTIONS: Record<WidgetType, string> = {
  raspa: "Tres corazones metálicos que tus invitados raspan para descubrir la fecha.",
  locket: "Un medallón de joyería en 3D que se abre para mostrar dos fotografías.",
  countdown: "Cuenta regresiva en tiempo real con diez estilos elegantes.",
};
