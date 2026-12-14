import type { MetalStops } from "@/lib/metals";
import type { Texture } from "./config";
import { HEART_H, HEART_PATH, HEART_W } from "./heartPath";

function rng(seed: number) {
  return () => {
    seed |= 0; seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/**
 * Pinta un corazón metálico realista en el canvas (tamaño en píxeles reales).
 * Devuelve la cantidad de píxeles opacos (para medir el progreso del raspado).
 */
export function paintMetalHeart(canvas: HTMLCanvasElement, stops: MetalStops, texture: Texture, seed = 7): number {
  const ctx = canvas.getContext("2d", { willReadFrequently: true })!;
  const W = canvas.width, H = canvas.height;
  const [dark, mid, light, mid2, hi] = stops;
  const rand = rng(seed);
  const path = new Path2D(HEART_PATH);
  const sx = W / HEART_W, sy = H / HEART_H;

  ctx.save();
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.globalCompositeOperation = "source-over";
  ctx.clearRect(0, 0, W, H);
  ctx.setTransform(sx, 0, 0, sy, 0, 0);
  ctx.clip(path);
  ctx.setTransform(1, 0, 0, 1, 0, 0);

  // 1. Degradado base (reflejo diagonal de metal)
  const g = ctx.createLinearGradient(0, 0, W, H);
  g.addColorStop(0, mid2);
  g.addColorStop(0.18, light);
  g.addColorStop(0.32, mid);
  g.addColorStop(0.47, hi);
  g.addColorStop(0.55, light);
  g.addColorStop(0.7, mid);
  g.addColorStop(0.86, dark);
  g.addColorStop(1, mid2);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, H);

  // Reflejo ambiental vertical suave
  const v = ctx.createLinearGradient(0, 0, 0, H);
  v.addColorStop(0, "rgba(255,255,255,0.28)");
  v.addColorStop(0.45, "rgba(255,255,255,0)");
  v.addColorStop(1, "rgba(0,0,0,0.22)");
  ctx.fillStyle = v;
  ctx.fillRect(0, 0, W, H);

  // 2. Textura
  if (texture === "cepillado") {
    for (let y = 0; y < H; y += Math.max(1, W / 260)) {
      const a = rand() * 0.11;
      ctx.strokeStyle = rand() > 0.5 ? `rgba(255,255,255,${a})` : `rgba(0,0,0,${a * 0.8})`;
      ctx.lineWidth = Math.max(0.5, W / 400) * (0.5 + rand());
      ctx.beginPath();
      const tilt = H * 0.04;
      ctx.moveTo(0, y);
      ctx.lineTo(W, y - tilt);
      ctx.stroke();
    }
  } else if (texture === "martillado") {
    const n = 90;
    for (let i = 0; i < n; i++) {
      const x = rand() * W, y = rand() * H, r = W * (0.035 + rand() * 0.04);
      const dg = ctx.createRadialGradient(x - r * 0.35, y - r * 0.35, r * 0.1, x, y, r);
      dg.addColorStop(0, "rgba(255,255,255,0.32)");
      dg.addColorStop(0.55, "rgba(255,255,255,0.03)");
      dg.addColorStop(0.85, "rgba(0,0,0,0.14)");
      dg.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = dg;
      ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
    }
  } else if (texture === "foil") {
    for (let i = 0; i < 70; i++) {
      const x = rand() * W, y = rand() * H, r = W * (0.06 + rand() * 0.1);
      ctx.beginPath();
      for (let k = 0; k < 3; k++) {
        const ang = rand() * Math.PI * 2;
        const px = x + Math.cos(ang) * r, py = y + Math.sin(ang) * r;
        k === 0 ? ctx.moveTo(px, py) : ctx.lineTo(px, py);
      }
      ctx.closePath();
      ctx.fillStyle = rand() > 0.5 ? `rgba(255,255,255,${0.08 + rand() * 0.18})` : `rgba(0,0,0,${0.05 + rand() * 0.12})`;
      ctx.fill();
    }
  } else if (texture === "pulido") {
    ctx.save();
    ctx.globalCompositeOperation = "screen";
    const band = ctx.createLinearGradient(W * 0.15, 0, W * 0.75, H);
    band.addColorStop(0.3, "rgba(255,255,255,0)");
    band.addColorStop(0.42, "rgba(255,255,255,0.55)");
    band.addColorStop(0.47, "rgba(255,255,255,0.1)");
    band.addColorStop(0.52, "rgba(255,255,255,0.35)");
    band.addColorStop(0.62, "rgba(255,255,255,0)");
    ctx.fillStyle = band;
    ctx.fillRect(0, 0, W, H);
    ctx.restore();
  }

  if (texture === "satinado" || texture === "brillos" || texture === "cepillado" || texture === "foil") {
    const img = ctx.getImageData(0, 0, W, H);
    const d = img.data;
    const amp = texture === "satinado" ? 16 : 9;
    for (let i = 0; i < d.length; i += 4) {
      if (d[i + 3] === 0) continue;
      const n = (rand() - 0.5) * amp;
      d[i] += n; d[i + 1] += n; d[i + 2] += n;
    }
    ctx.putImageData(img, 0, 0);
  }

  if (texture === "brillos") {
    for (let i = 0; i < 140; i++) {
      const x = rand() * W, y = rand() * H, r = W * (0.003 + rand() * 0.008);
      ctx.fillStyle = `rgba(255,255,255,${0.5 + rand() * 0.5})`;
      ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
      if (rand() > 0.82) {
        ctx.strokeStyle = "rgba(255,255,255,0.8)";
        ctx.lineWidth = Math.max(0.6, W / 500);
        const l = r * 5;
        ctx.beginPath(); ctx.moveTo(x - l, y); ctx.lineTo(x + l, y); ctx.moveTo(x, y - l); ctx.lineTo(x, y + l); ctx.stroke();
      }
    }
  }

  // 3. Brillo especular en el lóbulo izquierdo
  const sp = ctx.createRadialGradient(W * 0.3, H * 0.22, 0, W * 0.3, H * 0.22, W * 0.28);
  sp.addColorStop(0, "rgba(255,255,255,0.55)");
  sp.addColorStop(1, "rgba(255,255,255,0)");
  ctx.fillStyle = sp;
  ctx.fillRect(0, 0, W, H);

  // 4. Biselado: sombra interior abajo-derecha y luz arriba-izquierda (volumen)
  const frame = new Path2D();
  frame.rect(-W, -H, W * 3, H * 3);
  const m = new DOMMatrix().scale(sx, sy);
  frame.addPath(path, m);
  const k = W * 0.035;
  ctx.shadowBlur = W * 0.05;
  ctx.shadowColor = "rgba(0,0,0,0.55)";
  ctx.shadowOffsetX = -k; ctx.shadowOffsetY = -k;
  ctx.fillStyle = "#000";
  ctx.fill(frame, "evenodd");
  ctx.shadowColor = "rgba(255,255,255,0.75)";
  ctx.shadowOffsetX = k; ctx.shadowOffsetY = k;
  ctx.fill(frame, "evenodd");
  ctx.shadowColor = "transparent";

  // 5. Fino borde interior
  ctx.setTransform(sx, 0, 0, sy, 0, 0);
  ctx.lineWidth = 1.6;
  ctx.strokeStyle = "rgba(0,0,0,0.25)";
  ctx.stroke(path);
  ctx.restore();

  // Cuenta de píxeles opacos (muestreo)
  const data = ctx.getImageData(0, 0, W, H).data;
  let opaque = 0;
  for (let i = 3; i < data.length; i += 4 * 7) if (data[i] > 200) opaque++;
  return opaque;
}

export function clearedFraction(canvas: HTMLCanvasElement, totalOpaque: number): number {
  if (!totalOpaque) return 0;
  const ctx = canvas.getContext("2d", { willReadFrequently: true })!;
  const data = ctx.getImageData(0, 0, canvas.width, canvas.height).data;
  let opaque = 0;
  for (let i = 3; i < data.length; i += 4 * 7) if (data[i] > 200) opaque++;
  return Math.max(0, Math.min(1, 1 - opaque / totalOpaque));
}
