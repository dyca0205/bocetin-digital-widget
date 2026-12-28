"use client";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { HAS_SUPABASE, SUPABASE_ANON_KEY, SUPABASE_URL, siteOrigin } from "./env";
import { blobToDataUrl, prepareImage } from "./image";
import type { AppUser, WidgetRecord, WidgetType } from "./types";

export interface WidgetStore {
  mode: "supabase" | "local";
  getUser(): Promise<AppUser | null>;
  onAuthChange(cb: (u: AppUser | null) => void): () => void;
  signIn(email: string, password: string): Promise<void>;
  signUp(email: string, password: string): Promise<{ needsConfirmation: boolean }>;
  signOut(): Promise<void>;
  resetPassword(email: string): Promise<void>;
  updatePassword(password: string): Promise<void>;
  list(): Promise<WidgetRecord[]>;
  get(id: string): Promise<WidgetRecord | null>;
  getPublished(publicId: string): Promise<WidgetRecord | null>;
  create(input: { type: WidgetType; name: string; config: unknown }): Promise<WidgetRecord>;
  update(id: string, patch: Partial<Pick<WidgetRecord, "name" | "config" | "is_published">>): Promise<WidgetRecord>;
  remove(id: string): Promise<void>;
  duplicate(id: string): Promise<WidgetRecord>;
  uploadImage(file: File): Promise<string>;
}

const COLS = "id, public_id, type, name, config, is_published, created_at, updated_at";

function translateAuthError(e: { message?: string } | null): Error {
  const m = e?.message || "Error desconocido";
  if (/Invalid login credentials/i.test(m)) return new Error("Correo o contraseña incorrectos.");
  if (/Email not confirmed/i.test(m)) return new Error("Confirma tu correo antes de entrar (revisa tu bandeja de entrada).");
  if (/already registered/i.test(m)) return new Error("Ya existe una cuenta con este correo.");
  if (/Password should be/i.test(m)) return new Error("La contraseña debe tener al menos 8 caracteres.");
  if (/rate limit/i.test(m)) return new Error("Demasiados intentos. Espera unos minutos.");
  return new Error(m);
}

class SupabaseStore implements WidgetStore {
  mode = "supabase" as const;
  sb: SupabaseClient;
  constructor() {
    this.sb = createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
      auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true },
    });
  }
  private toUser(u: { id: string; email?: string } | null | undefined): AppUser | null {
    return u ? { id: u.id, email: u.email || "" } : null;
  }
  async getUser() {
    const { data } = await this.sb.auth.getSession();
    return this.toUser(data.session?.user);
  }
  onAuthChange(cb: (u: AppUser | null) => void) {
    const { data } = this.sb.auth.onAuthStateChange((_e, s) => cb(this.toUser(s?.user)));
    return () => data.subscription.unsubscribe();
  }
  async signIn(email: string, password: string) {
    const { error } = await this.sb.auth.signInWithPassword({ email, password });
    if (error) throw translateAuthError(error);
  }
  async signUp(email: string, password: string) {
    const { data, error } = await this.sb.auth.signUp({
      email, password, options: { emailRedirectTo: `${siteOrigin()}/mis-widgets` },
    });
    if (error) throw translateAuthError(error);
    return { needsConfirmation: !data.session };
  }
  async signOut() { await this.sb.auth.signOut(); }
  async resetPassword(email: string) {
    const { error } = await this.sb.auth.resetPasswordForEmail(email, { redirectTo: `${siteOrigin()}/restablecer` });
    if (error) throw translateAuthError(error);
  }
  async updatePassword(password: string) {
    const { error } = await this.sb.auth.updateUser({ password });
    if (error) throw translateAuthError(error);
  }
  private async requireUser() {
    const u = await this.getUser();
    if (!u) throw new Error("Inicia sesión para continuar.");
    return u;
  }
  async list() {
    await this.requireUser();
    const { data, error } = await this.sb.from("widgets").select(COLS).order("updated_at", { ascending: false });
    if (error) throw new Error(error.message);
    return (data || []) as WidgetRecord[];
  }
  async get(id: string) {
    const { data, error } = await this.sb.from("widgets").select(COLS).eq("id", id).maybeSingle();
    if (error) throw new Error(error.message);
    return (data as WidgetRecord) || null;
  }
  async getPublished(publicId: string) {
    const { data } = await this.sb.rpc("get_published_widget", { p_public_id: publicId });
    const row = Array.isArray(data) ? data[0] : null;
    return row ? ({ ...row, id: row.public_id, is_published: true, created_at: row.updated_at } as WidgetRecord) : null;
  }
  async create(input: { type: WidgetType; name: string; config: unknown }) {
    await this.requireUser();
    const { data, error } = await this.sb.from("widgets").insert(input).select(COLS).single();
    if (error) throw new Error(error.message);
    return data as WidgetRecord;
  }
  async update(id: string, patch: Partial<Pick<WidgetRecord, "name" | "config" | "is_published">>) {
    const { data, error } = await this.sb.from("widgets").update(patch).eq("id", id).select(COLS).single();
    if (error) throw new Error(error.message);
    return data as WidgetRecord;
  }
  async remove(id: string) {
    const { error } = await this.sb.from("widgets").delete().eq("id", id);
    if (error) throw new Error(error.message);
  }
  async duplicate(id: string) {
    const w = await this.get(id);
    if (!w) throw new Error("Widget no encontrado.");
    return this.create({ type: w.type, name: `${w.name} (copia)`.slice(0, 120), config: w.config });
  }
  async uploadImage(file: File) {
    const u = await this.requireUser();
    const blob = await prepareImage(file);
    const ext = blob.type === "image/png" ? "png" : "jpg";
    const path = `${u.id}/${crypto.randomUUID()}.${ext}`;
    const { error } = await this.sb.storage.from("widget-images").upload(path, blob, { contentType: blob.type, upsert: false });
    if (error) throw new Error("No se pudo subir la foto: " + error.message);
    return this.sb.storage.from("widget-images").getPublicUrl(path).data.publicUrl;
  }
}

/** Modo local: sin servidor configurado, todo se guarda en este navegador. */
class LocalStore implements WidgetStore {
  mode = "local" as const;
  key = "bocetin.widgets.v1";
  user: AppUser = { id: "local", email: "este navegador" };
  private memory: WidgetRecord[] | null = null; // respaldo si el navegador bloquea localStorage
  private read(): WidgetRecord[] {
    if (this.memory) return [...this.memory];
    try { return JSON.parse(localStorage.getItem(this.key) || "[]"); } catch { this.memory = []; return []; }
  }
  private write(list: WidgetRecord[]) {
    if (this.memory) { this.memory = list; return; }
    try { localStorage.setItem(this.key, JSON.stringify(list)); }
    catch (e: any) {
      if (e?.name === "QuotaExceededError") throw new Error("El almacenamiento del navegador está lleno. Usa fotos más pequeñas o configura Supabase.");
      this.memory = list;
    }
  }
  async getUser() { return this.user; }
  onAuthChange() { return () => {}; }
  async signIn() {}
  async signUp() { return { needsConfirmation: false }; }
  async signOut() {}
  async resetPassword() {}
  async updatePassword() {}
  async list() { return this.read().sort((a, b) => b.updated_at.localeCompare(a.updated_at)); }
  async get(id: string) { return this.read().find((w) => w.id === id) || null; }
  async getPublished(publicId: string) { return this.read().find((w) => w.public_id === publicId && w.is_published) || null; }
  async create(input: { type: WidgetType; name: string; config: unknown }) {
    const now = new Date().toISOString();
    const w: WidgetRecord = { id: crypto.randomUUID(), public_id: crypto.randomUUID(), is_published: false, created_at: now, updated_at: now, ...input };
    this.write([w, ...this.read()]);
    return w;
  }
  async update(id: string, patch: Partial<Pick<WidgetRecord, "name" | "config" | "is_published">>) {
    const list = this.read();
    const i = list.findIndex((w) => w.id === id);
    if (i < 0) throw new Error("Widget no encontrado.");
    list[i] = { ...list[i], ...patch, updated_at: new Date().toISOString() };
    this.write(list);
    return list[i];
  }
  async remove(id: string) { this.write(this.read().filter((w) => w.id !== id)); }
  async duplicate(id: string) {
    const w = await this.get(id);
    if (!w) throw new Error("Widget no encontrado.");
    return this.create({ type: w.type, name: `${w.name} (copia)`, config: w.config });
  }
  async uploadImage(file: File) {
    return blobToDataUrl(await prepareImage(file, 1000));
  }
}

let instance: WidgetStore | null = null;
export function getStore(): WidgetStore {
  if (!instance) instance = HAS_SUPABASE ? new SupabaseStore() : new LocalStore();
  return instance;
}

/** Cliente de Supabase compartido con la sesión iniciada (null en modo local). */
export function getSupabase(): SupabaseClient | null {
  const s = getStore();
  return s instanceof SupabaseStore ? s.sb : null;
}
