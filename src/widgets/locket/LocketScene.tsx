"use client";
import { useEffect, useMemo, useRef } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { fontStack } from "@/lib/fonts";
import { LOCKET_METALS, type LocketConfig, type PhotoSettings } from "./config";

// ---------- Geometría del corazón ----------
const HINGE_X = -0.955;
const HINGE_Y = 0.3;
const BOX_W = 1.92, BOX_H = 1.72; // caja aproximada del corazón

function heartShape(k = 1, cy = 0.04): THREE.Shape {
  // Coordenadas derivadas del trazado SVG del corazón (centrado en 0,0)
  const P = (x: number, y: number) => new THREE.Vector2(x * k, (y - cy) * k + cy);
  const s = new THREE.Shape();
  const a = P(0, -0.86);
  s.moveTo(a.x, a.y);
  const seg = (c1: THREE.Vector2, c2: THREE.Vector2, e: THREE.Vector2) => s.bezierCurveTo(c1.x, c1.y, c2.x, c2.y, e.x, e.y);
  seg(P(-0.6, -0.46), P(-0.96, -0.1), P(-0.96, 0.34));
  seg(P(-0.96, 0.66), P(-0.72, 0.86), P(-0.44, 0.86));
  seg(P(-0.24, 0.86), P(-0.08, 0.74), P(0, 0.58));
  seg(P(0.08, 0.74), P(0.24, 0.86), P(0.44, 0.86));
  seg(P(0.72, 0.86), P(0.96, 0.66), P(0.96, 0.34));
  seg(P(0.96, -0.1), P(0.6, -0.46), P(0, -0.86));
  return s;
}

function ringShape(outerK: number, innerK: number) {
  const s = heartShape(outerK);
  const hole = new THREE.Path(heartShape(innerK).getPoints(80).reverse());
  s.holes.push(hole);
  return s;
}

function extrude(shape: THREE.Shape, depth: number, bevel: number) {
  const g = new THREE.ExtrudeGeometry(shape, { depth, bevelEnabled: bevel > 0, bevelThickness: bevel, bevelSize: bevel, bevelSegments: 6, curveSegments: 48 });
  g.computeVertexNormals();
  return g;
}

/** Forma plana del corazón con UV normalizadas (para las fotografías). */
function photoGeometry(k: number) {
  const g = new THREE.ShapeGeometry(heartShape(k), 64);
  const pos = g.attributes.position as THREE.BufferAttribute;
  const uv = new Float32Array(pos.count * 2);
  g.computeBoundingBox();
  const bb = g.boundingBox!;
  const w = bb.max.x - bb.min.x, h = bb.max.y - bb.min.y;
  for (let i = 0; i < pos.count; i++) {
    uv[i * 2] = (pos.getX(i) - bb.min.x) / w;
    uv[i * 2 + 1] = (pos.getY(i) - bb.min.y) / h;
  }
  g.setAttribute("uv", new THREE.BufferAttribute(uv, 2));
  return { geo: g, aspect: w / h };
}

// ---------- Texturas ----------
function placeholderTexture(label: string, tint: string) {
  const c = document.createElement("canvas");
  c.width = c.height = 512;
  const x = c.getContext("2d")!;
  const g = x.createLinearGradient(0, 0, 512, 512);
  g.addColorStop(0, "#FCE8EF");
  g.addColorStop(1, tint);
  x.fillStyle = g;
  x.fillRect(0, 0, 512, 512);
  x.fillStyle = "rgba(255,255,255,.75)";
  x.beginPath(); x.arc(256, 210, 70, 0, Math.PI * 2); x.fill();
  x.beginPath(); x.ellipse(256, 400, 130, 95, 0, Math.PI, 0); x.fill();
  x.fillStyle = "#85516A";
  x.font = "italic 40px Georgia, serif";
  x.textAlign = "center";
  x.fillText(label, 256, 335);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

const photoVert = /* glsl */ `
varying vec2 vUv;
void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`;
const photoFrag = /* glsl */ `
uniform sampler2D map; uniform float zoom; uniform float rot; uniform vec2 offset; uniform float boxA; uniform float imgA;
uniform float bright; uniform float contrast; uniform float gray;
varying vec2 vUv;
void main(){
  vec2 p = vUv - 0.5; p.x *= boxA;
  float c = cos(rot), s = sin(rot);
  p = mat2(c, s, -s, c) * p;
  p /= zoom; p -= offset;
  float fit = min(1.0, imgA / boxA);
  vec2 q = p * fit / vec2(imgA, 1.0) + 0.5;
  vec3 col = texture2D(map, clamp(q, 0.001, 0.999)).rgb;
  col = (col - 0.5) * contrast + 0.5;
  col *= bright;
  float l = dot(col, vec3(0.299, 0.587, 0.114));
  col = mix(col, vec3(l), gray);
  // sombra suave hacia el borde para dar profundidad
  vec2 e = vUv - vec2(0.5, 0.55);
  col *= 1.0 - smoothstep(0.32, 0.62, length(e)) * 0.35;
  gl_FragColor = vec4(clamp(col, 0.0, 1.0), 1.0);
  #include <colorspace_fragment>
}`;

function usePhotoMaterial(p: PhotoSettings, boxA: number, label: string, tint: string) {
  const mat = useMemo(() => new THREE.ShaderMaterial({
    vertexShader: photoVert, fragmentShader: photoFrag,
    uniforms: {
      map: { value: null }, zoom: { value: 1 }, rot: { value: 0 }, offset: { value: new THREE.Vector2() }, boxA: { value: boxA }, imgA: { value: 1 },
      bright: { value: 1 }, contrast: { value: 1 }, gray: { value: 0 },
    },
  }), [boxA]);
  // Imagen (se reemplaza sin tocar la estructura ni la animación)
  useEffect(() => {
    let alive = true;
    let tex: THREE.Texture;
    if (!p.url) {
      tex = placeholderTexture(label, tint);
      mat.uniforms.map.value = tex;
      mat.uniforms.imgA.value = 1;
    } else {
      const loader = new THREE.TextureLoader();
      loader.setCrossOrigin("anonymous");
      tex = loader.load(p.url, (t) => {
        if (!alive) return;
        const img = t.image as HTMLImageElement;
        mat.uniforms.imgA.value = img.width / img.height;
        mat.uniforms.map.value = t;
      });
      tex.colorSpace = THREE.SRGBColorSpace;
      tex.anisotropy = 8;
    }
    return () => { alive = false; tex.dispose(); };
  }, [p.url, mat, label, tint]);
  mat.uniforms.zoom.value = Math.max(0.2, p.zoom);
  mat.uniforms.rot.value = (p.rotation * Math.PI) / 180;
  mat.uniforms.offset.value.set(p.x / 100, p.y / 100);
  mat.uniforms.bright.value = p.brightness;
  mat.uniforms.contrast.value = p.contrast;
  mat.uniforms.gray.value = p.grayscale ? 1 : 0;
  return mat;
}

function engravingTextures(cfg: LocketConfig["inscription"], fontsReady: number) {
  const S = 1024;
  const make = () => { const c = document.createElement("canvas"); c.width = c.height = S; return c; };
  const bump = make(), color = make();
  const b = bump.getContext("2d")!, k = color.getContext("2d")!;
  b.fillStyle = "rgb(128,128,128)"; b.fillRect(0, 0, S, S);
  k.fillStyle = "#ffffff"; k.fillRect(0, 0, S, S);
  if (cfg.show && cfg.text) {
    // Caja del mapa UV: [-1,1] × [-1,1] → 1024 px
    const px = (cfg.size / 300) * S * 0.9;
    const font = `${cfg.italic ? "italic " : ""}${cfg.bold ? 700 : 400} ${px}px ${fontStack(cfg.font)}`;
    const draw = (ctx: CanvasRenderingContext2D, style: string, blur = 0, dx = 0, dy = 0) => {
      ctx.save();
      ctx.translate(S / 2 + (cfg.x / 100) * S * 0.5 + dx, S / 2 - (cfg.y / 100) * S * 0.5 + dy);
      ctx.rotate((cfg.rotation * Math.PI) / 180);
      ctx.font = font;
      (ctx as any).letterSpacing = `${cfg.letterSpacing * 3}px`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.filter = blur ? `blur(${blur}px)` : "none";
      ctx.fillStyle = style;
      ctx.fillText(cfg.text, 0, 0);
      ctx.restore();
    };
    const raised = cfg.style === "relieve";
    const depth = cfg.style === "profundo" ? 1 : cfg.style === "esmaltado" ? 0.5 : 0.75;
    draw(b, raised ? "rgb(235,235,235)" : `rgb(${Math.round(128 - 118 * depth)},${Math.round(128 - 118 * depth)},${Math.round(128 - 118 * depth)})`, 3);
    draw(b, raised ? "rgb(255,255,255)" : "rgb(0,0,0)", 0);
    const alpha = cfg.style === "esmaltado" ? 1 : cfg.style === "relieve" ? 0.15 : cfg.style === "profundo" ? 0.85 : 0.6;
    k.globalAlpha = alpha;
    draw(k, cfg.color, 1);
    k.globalAlpha = 1;
  }
  const toTex = (c: HTMLCanvasElement, srgb: boolean) => {
    const t = new THREE.CanvasTexture(c);
    t.repeat.set(0.5, 0.5);
    t.offset.set(0.5, 0.5);
    t.anisotropy = 8;
    if (srgb) t.colorSpace = THREE.SRGBColorSpace;
    return t;
  };
  void fontsReady;
  return { bumpMap: toTex(bump, false), map: toTex(color, true) };
}

// ---------- Escena ----------
function EnvironmentSetup() {
  const { gl, scene } = useThree();
  useEffect(() => {
    const pmrem = new THREE.PMREMGenerator(gl);
    const env = pmrem.fromScene(new RoomEnvironment(), 0.03).texture;
    scene.environment = env;
    return () => { env.dispose(); pmrem.dispose(); scene.environment = null; };
  }, [gl, scene]);
  return null;
}

function easeInOut(t: number) { return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; }

function Locket({ cfg, open, fontsReady }: { cfg: LocketConfig; open: boolean; fontsReady: number }) {
  const group = useRef<THREE.Group>(null);
  const lid = useRef<THREE.Group>(null);
  const progress = useRef(open ? 1 : 0);

  const metalColor = cfg.metal === "personalizado" ? cfg.customMetal : (LOCKET_METALS.find((m) => m.value === cfg.metal) || LOCKET_METALS[0]).color;
  const roughness = 0.42 - cfg.polish * 0.36;

  const innerK = Math.max(0.6, 1 - cfg.frameThickness / 100);
  const T = 0.15; // grosor de cada mitad
  const geos = useMemo(() => {
    const ring = extrude(ringShape(1, innerK), T - 0.04, 0.02);
    const plate = extrude(heartShape(1), 0.035, 0.018);
    const rim = extrude(ringShape(0.93, 0.885), 0.012, 0.008);
    const rim2 = extrude(ringShape(innerK + 0.035, innerK), 0.012, 0.006);
    const photo = photoGeometry(innerK - 0.015);
    return { ring, plate, rim, rim2, photo };
  }, [innerK]);
  useEffect(() => () => { Object.values(geos).forEach((g: any) => (g.geo || g).dispose()); }, [geos]);

  const metal = useMemo(() => new THREE.MeshPhysicalMaterial({ metalness: 1, roughness, color: new THREE.Color(metalColor), clearcoat: 0.6, clearcoatRoughness: 0.08, envMapIntensity: 1.25 }), [metalColor, roughness]);
  const engr = useMemo(() => engravingTextures(cfg.inscription, fontsReady), [cfg.inscription, fontsReady]);
  const coverMat = useMemo(() => {
    const m = metal.clone();
    m.map = engr.map;
    m.bumpMap = engr.bumpMap;
    m.bumpScale = cfg.inscription.style === "profundo" ? 6 : cfg.inscription.style === "relieve" ? 4 : 3;
    return m;
  }, [metal, engr, cfg.inscription.style]);
  useEffect(() => () => { engr.map.dispose(); engr.bumpMap.dispose(); coverMat.dispose(); }, [engr, coverMat]);
  useEffect(() => () => metal.dispose(), [metal]);

  const leftMat = usePhotoMaterial(cfg.photoLeft, geos.photo.aspect, "Foto izquierda", "#EBC6D3");
  const rightMat = usePhotoMaterial(cfg.photoRight, geos.photo.aspect, "Foto derecha", "#C889A0");

  useFrame((state, dt) => {
    const step = dt / Math.max(0.2, cfg.speed);
    progress.current = THREE.MathUtils.clamp(progress.current + (open ? step : -step), 0, 1);
    const e = easeInOut(progress.current);
    if (lid.current) lid.current.rotation.y = -THREE.MathUtils.degToRad(cfg.openAngle) * e;
    if (group.current) {
      const t = state.clock.elapsedTime;
      group.current.position.x = -HINGE_X * e;
      group.current.rotation.y = Math.sin(t * 0.7) * 0.14 * (1 - e) + 0.12 * e * 0;
      group.current.rotation.x = -0.12 + Math.sin(t * 0.5) * 0.03;
      group.current.position.y = Math.sin(t * 0.9) * 0.02;
    }
  });

  // Base (mitad trasera): placa al fondo + anillo; interior hacia +z
  // Tapa: anillo + placa al frente; se abre sobre la bisagra hacia la izquierda.
  return (
    <group ref={group}>
      {/* Mitad trasera */}
      <group>
        <mesh geometry={geos.plate} material={metal} position={[0, 0, -T - 0.035]} />
        <mesh geometry={geos.ring} material={metal} position={[0, 0, -T + 0.02]} />
        <mesh geometry={geos.rim2} material={metal} position={[0, 0, -0.13]} />
        <mesh geometry={geos.photo.geo} material={rightMat} position={[0, 0, -0.128]} />
      </group>
      {/* Bisagra: nudillos fijos */}
      {[-0.13, 0.13].map((dy) => (
        <mesh key={dy} position={[HINGE_X - 0.01, HINGE_Y + dy, 0]} material={metal}>
          <cylinderGeometry args={[0.045, 0.045, 0.1, 24]} />
        </mesh>
      ))}
      {/* Tapa con pivote en la bisagra */}
      <group position={[HINGE_X, 0, 0]}>
        <group ref={lid}>
          <group position={[-HINGE_X, 0, 0]}>
            <mesh geometry={geos.ring} material={metal} position={[0, 0, 0.02]} />
            <mesh geometry={geos.plate} material={[coverMat, metal]} position={[0, 0, T]} />
            <mesh geometry={geos.rim} material={metal} position={[0, 0, T + 0.055]} />
            <mesh geometry={geos.rim2} material={metal} position={[0, 0, 0.118]} />
            <mesh geometry={geos.photo.geo} material={leftMat} position={[0, 0, 0.128]} rotation={[0, Math.PI, 0]} />
          </group>
          <mesh position={[0 - 0.01, HINGE_Y, 0]} material={metal}>
            <cylinderGeometry args={[0.045, 0.045, 0.15, 24]} />
          </mesh>
        </group>
      </group>
    </group>
  );
}

export default function LocketScene({ cfg, open, fontsReady }: { cfg: LocketConfig; open: boolean; fontsReady: number }) {
  return (
    <Canvas
      dpr={[1, 2]}
      resize={{ offsetSize: true }}
      gl={{ alpha: true, antialias: true, toneMapping: THREE.ACESFilmicToneMapping, toneMappingExposure: 0.98 }}
      camera={{ fov: 28, position: [0, 0, 5.1], near: 0.1, far: 50 }}
      style={{ width: "100%", height: "100%", background: "transparent" }}
    >
      <EnvironmentSetup />
      <ambientLight intensity={0.25} />
      <directionalLight position={[3, 4, 5]} intensity={1.6} />
      <directionalLight position={[-4, -1, 3]} intensity={0.5} color="#FCE8EF" />
      <Locket cfg={cfg} open={open} fontsReady={fontsReady} />
    </Canvas>
  );
}
