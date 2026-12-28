"use client";
import type { SupabaseClient } from "@supabase/supabase-js";
import { blobToDataUrl, prepareImage } from "./image";
import { DEFAULT_PRODUCTS, DEFAULT_SETTINGS, DEFAULT_SITE, sortProducts, type Product, type SiteData, type SiteSettings } from "./site";
import { getSupabase } from "./store";

/** Lo que recibe quien compra. Solo lo ve la administración. */
export interface Delivery { link: string; notes: string }
export interface DeliveryFile { name: string; size: number }

/** Límite por archivo del plan gratuito de Supabase. */
export const MAX_FILE_MB = 50;
const FILES = "product-files";
const IMAGES = "site-images";

export interface SiteStore {
  mode: "supabase" | "local";
  isAdmin(): Promise<boolean>;
  /** Contenido completo, incluidos los productos ocultos. */
  load(): Promise<SiteData>;
  saveSettings(s: SiteSettings): Promise<void>;
  saveProduct(p: Product): Promise<void>;
  removeProduct(id: string): Promise<void>;
  reorder(ids: string[]): Promise<void>;
  uploadImage(file: File): Promise<string>;
  widgetPasswordIsSet(): Promise<boolean>;
  setWidgetPassword(password: string): Promise<void>;
  getDelivery(id: string): Promise<Delivery>;
  saveDelivery(id: string, d: Delivery): Promise<void>;
  listFiles(id: string): Promise<DeliveryFile[]>;
  uploadFile(id: string, file: File): Promise<void>;
  removeFile(id: string, name: string): Promise<void>;
  /** Enlace temporal de descarga para enviar a quien compró. */
  fileLink(id: string, name: string, days: number): Promise<string>;
}

const check = (e: { message: string } | null) => {
  if (!e) return;
  if (/row-level security|permission denied/i.test(e.message)) throw new Error("Tu cuenta no tiene permiso de administración.");
  throw new Error(e.message);
};

class SupabaseSiteStore implements SiteStore {
  mode = "supabase" as const;
  constructor(private sb: SupabaseClient) {}
  async isAdmin() {
    const { data, error } = await this.sb.rpc("is_site_admin");
    return !error && data === true;
  }
  private async hasContent() {
    const { data, error } = await this.sb.from("site_settings").select("id").eq("id", 1).maybeSingle();
    check(error);
    return Boolean(data);
  }
  /** La primera vez que se guarda algo, copia el catálogo inicial a la base de datos. */
  private async ensureSeed() {
    if (await this.hasContent()) return;
    check((await this.sb.from("products").upsert(DEFAULT_PRODUCTS, { onConflict: "id", ignoreDuplicates: true })).error);
    check((await this.sb.from("site_settings").upsert({ id: 1, data: DEFAULT_SETTINGS }, { onConflict: "id", ignoreDuplicates: true })).error);
  }
  async load() {
    const [s, p] = await Promise.all([
      this.sb.from("site_settings").select("data").eq("id", 1).maybeSingle(),
      this.sb.from("products").select("*").order("position"),
    ]);
    check(s.error); check(p.error);
    if (!s.data) return DEFAULT_SITE;
    return { settings: { ...DEFAULT_SETTINGS, ...(s.data.data as Partial<SiteSettings>) }, products: (p.data || []) as Product[] };
  }
  async saveSettings(data: SiteSettings) {
    await this.ensureSeed();
    check((await this.sb.from("site_settings").update({ data }).eq("id", 1)).error);
  }
  async saveProduct(p: Product) {
    await this.ensureSeed();
    check((await this.sb.from("products").upsert(p, { onConflict: "id" })).error);
  }
  async removeProduct(id: string) {
    await this.ensureSeed();
    const files = await this.listFiles(id);
    if (files.length) check((await this.sb.storage.from(FILES).remove(files.map((f) => `${id}/${f.name}`))).error);
    check((await this.sb.from("products").delete().eq("id", id)).error);
  }
  async reorder(ids: string[]) {
    await this.ensureSeed();
    const res = await Promise.all(ids.map((id, position) => this.sb.from("products").update({ position }).eq("id", id)));
    res.forEach((r) => check(r.error));
  }
  async uploadImage(file: File) {
    const blob = await prepareImage(file, 1200);
    const path = `${crypto.randomUUID()}.${blob.type === "image/png" ? "png" : "jpg"}`;
    check((await this.sb.storage.from(IMAGES).upload(path, blob, { contentType: blob.type })).error);
    return this.sb.storage.from(IMAGES).getPublicUrl(path).data.publicUrl;
  }
  async widgetPasswordIsSet() {
    const { data, error } = await this.sb.rpc("widget_password_is_set");
    check(error);
    return data === true;
  }
  async setWidgetPassword(password: string) {
    check((await this.sb.rpc("set_widget_password", { p_password: password })).error);
  }
  async getDelivery(id: string) {
    const { data, error } = await this.sb.from("product_delivery").select("link, notes").eq("product_id", id).maybeSingle();
    check(error);
    return (data as Delivery) || { link: "", notes: "" };
  }
  async saveDelivery(id: string, d: Delivery) {
    check((await this.sb.from("product_delivery").upsert({ product_id: id, ...d }, { onConflict: "product_id" })).error);
  }
  async listFiles(id: string) {
    const { data, error } = await this.sb.storage.from(FILES).list(id, { limit: 200, sortBy: { column: "name", order: "asc" } });
    check(error);
    return (data || []).filter((f) => f.id).map((f) => ({ name: f.name, size: Number(f.metadata?.size) || 0 }));
  }
  async uploadFile(id: string, file: File) {
    if (file.size > MAX_FILE_MB * 1024 * 1024) throw new Error(`"${file.name}" pesa más de ${MAX_FILE_MB} MB. Súbelo a Drive o Hotmart y pega el enlace de entrega.`);
    const dot = file.name.lastIndexOf(".");
    const clean = (s: string) => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^A-Za-z0-9 _-]+/g, "-").trim();
    const name = (clean(dot > 0 ? file.name.slice(0, dot) : file.name).slice(0, 100) || "archivo") + (dot > 0 ? "." + clean(file.name.slice(dot + 1)) : "");
    const { error } = await this.sb.storage.from(FILES).upload(`${id}/${name}`, file, { contentType: file.type || "application/octet-stream", upsert: false });
    if (error && /exists/i.test(error.message)) throw new Error(`Ya hay un archivo llamado "${name}". Elimínalo antes de subir la nueva versión.`);
    check(error);
  }
  async removeFile(id: string, name: string) {
    check((await this.sb.storage.from(FILES).remove([`${id}/${name}`])).error);
  }
  async fileLink(id: string, name: string, days: number) {
    const { data, error } = await this.sb.storage.from(FILES).createSignedUrl(`${id}/${name}`, days * 86400, { download: name });
    check(error);
    return data!.signedUrl;
  }
}

/** Modo local: el panel se puede probar, pero los cambios solo existen en este navegador. */
class LocalSiteStore implements SiteStore {
  mode = "local" as const;
  private key = "bocetin.site.v1";
  private read(): SiteData & { delivery: Record<string, Delivery> } {
    try {
      const d = JSON.parse(localStorage.getItem(this.key) || "null");
      if (d && Array.isArray(d.products)) return { settings: { ...DEFAULT_SETTINGS, ...d.settings }, products: d.products, delivery: d.delivery || {} };
    } catch { /* almacenamiento bloqueado o dañado: contenido inicial */ }
    return { settings: DEFAULT_SETTINGS, products: DEFAULT_PRODUCTS, delivery: {} };
  }
  private write(patch: Partial<SiteData & { delivery: Record<string, Delivery> }>) {
    try { localStorage.setItem(this.key, JSON.stringify({ ...this.read(), ...patch })); }
    catch { throw new Error("Este navegador no pudo guardar el cambio (almacenamiento lleno o bloqueado)."); }
  }
  async isAdmin() { return true; }
  async load() { const { settings, products } = this.read(); return { settings, products: sortProducts(products) }; }
  async saveSettings(settings: SiteSettings) { this.write({ settings }); }
  async saveProduct(p: Product) {
    const list = this.read().products;
    this.write({ products: list.some((x) => x.id === p.id) ? list.map((x) => (x.id === p.id ? p : x)) : [...list, p] });
  }
  async removeProduct(id: string) { this.write({ products: this.read().products.filter((p) => p.id !== id) }); }
  async reorder(ids: string[]) { this.write({ products: this.read().products.map((p) => ({ ...p, position: ids.indexOf(p.id) })) }); }
  async uploadImage(file: File) { return blobToDataUrl(await prepareImage(file, 700)); }
  async getDelivery(id: string) { return this.read().delivery[id] || { link: "", notes: "" }; }
  async saveDelivery(id: string, d: Delivery) { this.write({ delivery: { ...this.read().delivery, [id]: d } }); }
  async widgetPasswordIsSet() { return false; }
  async setWidgetPassword() { throw new Error("Para poner la contraseña primero hay que conectar Supabase."); }
  async listFiles() { return []; }
  async uploadFile() { throw new Error("Para guardar archivos primero hay que conectar Supabase."); }
  async removeFile() {}
  async fileLink(): Promise<string> { throw new Error("Para guardar archivos primero hay que conectar Supabase."); }
}

let instance: SiteStore | null = null;
export function getSiteStore(): SiteStore {
  if (!instance) { const sb = getSupabase(); instance = sb ? new SupabaseSiteStore(sb) : new LocalSiteStore(); }
  return instance;
}
