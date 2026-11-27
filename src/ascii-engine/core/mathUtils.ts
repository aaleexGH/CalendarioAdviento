/**
 * Utilidades matemáticas para arte generativo ASCII:
 * - Funciones de Distancia con Signo (SDF) 2D
 * - Ruido coherente 2D y Movimiento Browniano Fraccional (FBM)
 * - Interpolación y curvas de Bézier
 */

export function clamp(val: number, min: number, max: number): number {
  return val < min ? min : val > max ? max : val;
}

export function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

export function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = clamp((x - edge0) / (edge1 - edge0), 0, 1);
  return t * t * (3 - 2 * t);
}

/** Hash determinista rápido 2D */
export function hash2D(x: number, y: number): number {
  const h = Math.sin(x * 127.1 + y * 311.7) * 43758.5453123;
  return h - Math.floor(h);
}

/** Ruido de valor suave 2D en rango [0, 1] */
export function noise2D(x: number, y: number): number {
  const ix = Math.floor(x);
  const iy = Math.floor(y);
  const fx = x - ix;
  const fy = y - iy;

  const u = fx * fx * (3 - 2 * fx);
  const v = fy * fy * (3 - 2 * fy);

  const a = hash2D(ix, iy);
  const b = hash2D(ix + 1, iy);
  const c = hash2D(ix, iy + 1);
  const d = hash2D(ix + 1, iy + 1);

  return lerp(lerp(a, b, u), lerp(c, d, u), v);
}

/** Ruido turbulento multicapa (FBM) */
export function fbm2D(x: number, y: number, octaves = 3): number {
  let value = 0;
  let amplitude = 0.5;
  let freq = 1;
  for (let i = 0; i < octaves; i++) {
    value += amplitude * noise2D(x * freq, y * freq);
    freq *= 2.02;
    amplitude *= 0.5;
  }
  return value;
}

/** SDF de un círculo */
export function sdCircle(px: number, py: number, cx: number, cy: number, r: number): number {
  return Math.hypot(px - cx, py - cy) - r;
}

/** SDF de un segmento con grosor (cápsula) */
export function sdSegment(
  px: number,
  py: number,
  ax: number,
  ay: number,
  bx: number,
  by: number
): number {
  const pax = px - ax;
  const pay = py - ay;
  const bax = bx - ax;
  const bay = by - ay;
  const denom = bax * bax + bay * bay;
  const h = denom > 0.00001 ? clamp((pax * bax + pay * bay) / denom, 0, 1) : 0;
  return Math.hypot(pax - bax * h, pay - bay * h);
}

/** SDF de una caja orientada */
export function sdBox(
  px: number,
  py: number,
  cx: number,
  cy: number,
  halfW: number,
  halfH: number
): number {
  const dx = Math.abs(px - cx) - halfW;
  const dy = Math.abs(py - cy) - halfH;
  return Math.hypot(Math.max(dx, 0), Math.max(dy, 0)) + Math.min(Math.max(dx, dy), 0);
}

/** Unión suave (Smooth Minimum) para fusionar volúmenes orgánicos */
export function smin(a: number, b: number, k = 0.04): number {
  const h = clamp(0.5 + (0.5 * (b - a)) / k, 0, 1);
  return lerp(b, a, h) - k * h * (1 - h);
}
