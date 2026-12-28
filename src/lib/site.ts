/** Contenido del sitio: productos digitales, textos y datos de contacto. */
export type ProductKind = "plantilla" | "pdf" | "clase";

export const KIND_LABELS: Record<ProductKind, string> = {
  plantilla: "Plantilla de Canva",
  pdf: "PDF",
  clase: "Curso",
};

export interface Product {
  /** Identificador permanente: también es la dirección /productos/<id>. */
  id: string;
  name: string;
  kind: ProductKind;
  summary: string;
  includes: string[];
  image_url: string;
  video_url: string;
  price_pen: number | null;
  price_usd: number | null;
  hotmart_url: string;
  paypal_url: string;
  is_published: boolean;
  position: number;
}

/** Los cursos se guardan igual que los productos, pero se muestran en su propia sección. */
export const isCourse = (p: Product) => p.kind === "clase";

export interface SiteSettings {
  hero_title: string;
  hero_subtitle: string;
  about: string;
  whatsapp: string;
  tiktok_url: string;
  yape_number: string;
  yape_name: string;
  yape_qr_url: string;
  terms: string[];
}

export interface SiteData { settings: SiteSettings; products: Product[] }

export const DEFAULT_SETTINGS: SiteSettings = {
  hero_title: "Diseños listos para personalizar",
  hero_subtitle: "Archivos digitales editables para eventos, decoración y emprendimiento. Los personalizas en Canva y obtienes un resultado profesional en minutos.",
  about: "Bocetin Digital es un emprendimiento especializado en archivos digitales editables para eventos, decoración y emprendimiento. Creamos diseños prácticos, modernos y fáciles de usar. Diseñamos para que tú solo te preocupes por crear.",
  whatsapp: "51973586668",
  tiktok_url: "https://www.tiktok.com/@bocetindigital",
  yape_number: "",
  yape_name: "",
  yape_qr_url: "",
  terms: [
    "Todos los archivos, plantillas y recursos digitales adquiridos son de uso exclusivo para el comprador.",
    "Queda estrictamente prohibido compartir, revender, regalar, distribuir o publicar los archivos editables en cualquier plataforma, grupo, red social o medio digital.",
    "No está permitido transferir el acceso a terceros ni comercializar las plantillas como propias, aun cuando hayan sido modificadas.",
    "Se permite personalizar las plantillas para uso personal o para proyectos de sus propios clientes.",
    "Todos los diseños de Bocetin Digital están protegidos por derechos de autor. La compra otorga únicamente una licencia de uso, mas no la propiedad intelectual de los archivos.",
    "El incumplimiento de estas condiciones podrá dar lugar a la suspensión del acceso a futuros productos y a las acciones correspondientes por vulneración de derechos de autor.",
  ],
};

const kit = (id: string, name: string, summary: string, includes: string[]): Omit<Product, "position"> => ({
  id, name, summary, includes, kind: "plantilla", image_url: `/productos/${id}.jpg`, video_url: "",
  price_pen: null, price_usd: null, hotmart_url: "", paypal_url: "", is_published: true,
});

/** Catálogo inicial, tomado del catálogo 2026 publicado por Bocetin Digital. */
export const DEFAULT_PRODUCTS: Product[] = [
  kit("invitaciones-digitales", "Kit de +1000 invitaciones digitales", "Invitaciones 100% editables en Canva para todo tipo de celebración.", ["Baby shower", "Matrimonio", "Infantiles", "Invitaciones con video", "Revelación", "15 años"]),
  kit("invitaciones-pagina-web", "Kit de invitaciones en página web", "Invitaciones infantiles interactivas, editables en Canva y listas para compartir con un enlace.", ["Diseños infantiles editables", "Botón para la ubicación del evento", "Botón para confirmar asistencia"]),
  kit("mobiliario-digital", "Kit de mobiliario digital", "Crea tu propio boceto de decoración desde cero, fácil y rápido.", ["Cilindros, paneles y mesas", "Globos y flores", "Telas, cortinas y luces", "Entrega en un enlace de Drive", "Incluye tutorial"]),
  kit("moldes-de-cajas", "350 moldes de cajas y dulces", "Moldes de cajitas y empaques 100% editables en Canva.", ["Bolsita sorpresa", "Caja corazón", "Cajitas lunch y pirámide", "Servilleteros", "Banderines", "Regalo: guía para editar, imprimir y armar tus cajas"]),
  kit("kit-cumpleanero", "Kit cumpleañero", "Más de 40 plantillas editables para decorar el candy bar de tu fiesta.", ["Caja sorpresa", "Caja y bolsa para dulces", "Gorro cumpleañero", "Stickers", "Etiqueta para galleta", "Caja para canchita"]),
  kit("snacks-y-bebidas", "Kit de snacks y bebidas", "Más de 100 modelos infantiles de etiquetas editables en Canva.", ["Etiquetas para gaseosa", "Etiquetas para latas", "Etiquetas para dulces"]),
  kit("bolsitos-visor", "Kit de bolsitos visor", "Más de 40 diseños de bolsitos con visor, editables en Canva.", ["Más de 40 diseños", "Temáticas infantiles", "Listos para imprimir y armar"]),
  kit("portadas-y-caratulas", "Portadas, carátulas y etiquetas", "Más de 1000 plantillas escolares editables en Canva.", ["Portadas", "Carátulas", "Etiquetas", "Stickers"]),
  kit("plantilla-emprendedora", "Plantilla emprendedora", "Ofrece tus invitaciones digitales de manera profesional: agrega tu marca y tus diseños.", ["Más de 30 plantillas", "Personalizable con tu marca"]),
  kit("abecedario-y-numeros", "Molde de abecedario y números", "Letras y números en distintos diseños, 100% editables.", ["Moldes de abecedario", "Moldes de números"]),
  kit("super-kit-de-amor", "Super kit de amor", "Detalles románticos editables para aniversarios y fechas especiales.", ["Plantilla tipo revista", "Plantilla tipo periódico", "Plantilla CD", "Cuadros", "Plantilla tipo película", "Juego de cartas"]),
  kit("dia-del-maestro", "Moldes por el Día del Maestro", "Más de 20 diseños editables para agradecer a tus maestros.", ["Caja sobre", "Caja portalapicero", "Canasta dulcero", "Maletín", "Dedicatoria", "Porta taza"]),
  kit("dia-del-padre", "Moldes por el Día del Padre", "Cajas y detalles editables para sorprender a papá.", ["Caja corbata", "Mini cajas para botella", "Cuadros", "Caja bandeja", "Porta lata", "Caja sobre"]),
].map((p, position) => ({ ...p, position }));

export const DEFAULT_SITE: SiteData = { settings: DEFAULT_SETTINGS, products: DEFAULT_PRODUCTS };

/** Solo admite enlaces https (evita direcciones javascript: y similares). */
export function safeUrl(u: string | null | undefined): string {
  try { const x = new URL((u || "").trim()); return x.protocol === "https:" ? x.href : ""; } catch { return ""; }
}

export function whatsappUrl(phone: string, text: string): string {
  const n = phone.replace(/\D/g, "");
  return n ? `https://wa.me/${n}?text=${encodeURIComponent(text)}` : "";
}

export function priceLabel(p: Product): string {
  const out: string[] = [];
  if (p.price_pen != null) out.push(`S/ ${Number(p.price_pen).toFixed(2)}`);
  if (p.price_usd != null) out.push(`US$ ${Number(p.price_usd).toFixed(2)}`);
  return out.join(" · ");
}

export function slugify(s: string): string {
  return s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 60).replace(/-+$/, "");
}

export const sortProducts = (list: Product[]) => [...list].sort((a, b) => a.position - b.position || a.name.localeCompare(b.name));
