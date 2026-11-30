import * as THREE from "three";
import { azar } from "../util";

/** Fronda de ciprés artificial (verde lima) dibujada en un canvas con fondo transparente. */
export function texturaFronda(colores = ["#a6d64a", "#8fc23d", "#b8e05e", "#7fae34"], semilla = 3): THREE.CanvasTexture {
  const W = 256;
  const H = 512;
  const c = document.createElement("canvas");
  c.width = W;
  c.height = H;
  const ctx = c.getContext("2d")!;
  const r = azar(semilla);
  ctx.lineCap = "round";
  // tallo central
  ctx.strokeStyle = "#5d7a2a";
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(W / 2, H);
  ctx.quadraticCurveTo(W / 2 + 10, H / 2, W / 2, 10);
  ctx.stroke();
  // ramitas con hojitas escamosas
  for (let i = 0; i < 26; i++) {
    const y = H - 20 - i * ((H - 40) / 26);
    const lado = i % 2 === 0 ? 1 : -1;
    const largo = (W / 2 - 10) * (0.45 + 0.55 * Math.sin((i / 26) * Math.PI)) * (0.8 + r() * 0.3);
    for (let k = 0; k < 10; k++) {
      const t = k / 10;
      const x = W / 2 + lado * t * largo;
      const yy = y - t * 30;
      ctx.fillStyle = colores[Math.floor(r() * colores.length)];
      ctx.beginPath();
      ctx.ellipse(x, yy, 10 * (1 - t * 0.5), 5 * (1 - t * 0.4), lado * -0.6, 0, Math.PI * 2);
      ctx.fill();
      for (const s of [-1, 1]) {
        ctx.beginPath();
        ctx.ellipse(x + 3, yy + s * 7, 6 * (1 - t * 0.5), 3, s * 0.9, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  return t;
}

/** Espiga de flores tipo lavanda (rosa o morada). */
export function texturaEspiga(color: string, semilla = 9): THREE.CanvasTexture {
  const W = 64;
  const H = 256;
  const c = document.createElement("canvas");
  c.width = W;
  c.height = H;
  const ctx = c.getContext("2d")!;
  const r = azar(semilla);
  ctx.strokeStyle = "#5d6b3a";
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(W / 2, H);
  ctx.lineTo(W / 2, 8);
  ctx.stroke();
  const base = new THREE.Color(color);
  for (let i = 0; i < 90; i++) {
    const t = r();
    const y = 10 + t * (H * 0.75);
    const ancho = (W / 2 - 6) * (0.35 + t * 0.65);
    const x = W / 2 + (r() * 2 - 1) * ancho;
    const k = 0.75 + r() * 0.45;
    ctx.fillStyle = `rgb(${(base.r * 255 * k) | 0},${(base.g * 255 * k) | 0},${(base.b * 255 * k) | 0})`;
    ctx.beginPath();
    ctx.arc(x, y, 3 + r() * 3, 0, Math.PI * 2);
    ctx.fill();
  }
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}
