import { SceneArtProfile } from './SceneArtProfiles';

export interface StaticLayerBake {
  signature: string;
  canvas: HTMLCanvasElement;
  w: number;
  h: number;
  bakeMs: number;
  bufferKB: number;
  hasExternalReady: boolean;
}

export interface PrecomputedAsciiSequence {
  signature: string;
  cols: number;
  rows: number;
  fps: number;
  frames: Uint8Array[];
  targetFrameCount: number;
  bakeMs: number;
  bufferKB: number;
}

const staticLru = new Map<string, StaticLayerBake>();
const seqLru = new Map<string, PrecomputedAsciiSequence>();

const MAX_STATIC_BAKES = 4;
const MAX_SEQUENCES = 2;

export function clearAllAsciiCaches(): void {
  staticLru.clear();
  seqLru.clear();
}

export function getOrBakeStaticLayer(
  signature: string,
  w: number,
  h: number,
  hasExternalReady: boolean,
  paintFn: (ctx: CanvasRenderingContext2D, width: number, height: number) => void
): StaticLayerBake {
  const existing = staticLru.get(signature);
  if (existing && existing.w === w && existing.h === h && existing.hasExternalReady === hasExternalReady) {
    // Refrescar LRU
    staticLru.delete(signature);
    staticLru.set(signature, existing);
    return existing;
  }

  const t0 = performance.now();
  const canvas = existing?.canvas || document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d', { alpha: false });
  if (ctx) {
    ctx.fillStyle = '#040407';
    ctx.fillRect(0, 0, w, h);
    paintFn(ctx, w, h);
  }
  const bakeMs = +(performance.now() - t0).toFixed(2);
  const bufferKB = Math.round((w * h * 4) / 1024);

  if (staticLru.size >= MAX_STATIC_BAKES && !staticLru.has(signature)) {
    const oldest = staticLru.keys().next().value;
    if (oldest) staticLru.delete(oldest);
  }

  const baked: StaticLayerBake = {
    signature,
    canvas,
    w,
    h,
    bakeMs,
    bufferKB,
    hasExternalReady,
  };
  staticLru.set(signature, baked);
  return baked;
}

function clamp01(v: number): number {
  return v < 0 ? 0 : v > 1 ? 1 : v;
}

/**
 * Cuantiza una composición 2D/3D completa en un fotograma compacto RGBA8 (`cols × rows × 4` bytes)
 * con tone-mapping individual y detección Sobel direccional idéntica a Pass 1 de WebGL2.
 */
function quantizeCanvasToAsciiCellBuffer(
  srcCanvas: HTMLCanvasElement,
  scratchCanvas: HTMLCanvasElement,
  cols: number,
  rows: number,
  profile: SceneArtProfile
): Uint8Array {
  if (scratchCanvas.width !== cols || scratchCanvas.height !== rows) {
    scratchCanvas.width = cols;
    scratchCanvas.height = rows;
  }
  const sCtx = scratchCanvas.getContext('2d', { willReadFrequently: true });
  const out = new Uint8Array(cols * rows * 4);
  if (!sCtx) return out;

  sCtx.clearRect(0, 0, cols, rows);
  sCtx.drawImage(srcCanvas, 0, 0, cols, rows);
  const pixels = sCtx.getImageData(0, 0, cols, rows).data;

  // Paso 1: Tone-map RGB individual por celda
  const toneRgb = new Float32Array(cols * rows * 3);
  const perc = new Float32Array(cols * rows);
  const invBlack = 1 / Math.max(0.1, 1 - profile.blackPoint);

  for (let i = 0; i < cols * rows; i++) {
    const p4 = i * 4;
    let r = clamp01((pixels[p4] / 255 - profile.blackPoint) * invBlack);
    let g = clamp01((pixels[p4 + 1] / 255 - profile.blackPoint) * invBlack);
    let b = clamp01((pixels[p4 + 2] / 255 - profile.blackPoint) * invBlack);

    r = clamp01(Math.pow(r, profile.gamma) * profile.exposure);
    g = clamp01(Math.pow(g, profile.gamma) * profile.exposure);
    b = clamp01(Math.pow(b, profile.gamma) * profile.exposure);

    const luma = 0.2126 * r + 0.7152 * g + 0.0722 * b;
    r = clamp01(luma + (r - luma) * profile.saturation);
    g = clamp01(luma + (g - luma) * profile.saturation);
    b = clamp01(luma + (b - luma) * profile.saturation);

    const maxC = Math.max(r, g, b);
    perc[i] = luma * 0.28 + maxC * 0.72;
    toneRgb[i * 3] = r;
    toneRgb[i * 3 + 1] = g;
    toneRgb[i * 3 + 2] = b;
  }

  // Paso 2: Sobel direccional y empaquetado RGBA8 listo para subida directa a textura WebGL2
  for (let row = 0; row < rows; row++) {
    // Flip Y para coincidir con coordenadas tex2D WebGL2
    const invRow = rows - 1 - row;
    const rowUp = Math.max(0, row - 1);
    const rowDown = Math.min(rows - 1, row + 1);
    for (let col = 0; col < cols; col++) {
      const colL = Math.max(0, col - 1);
      const colR = Math.min(cols - 1, col + 1);

      const idx = row * cols + col;
      const gx = perc[row * cols + colR] - perc[row * cols + colL];
      const gy = perc[rowDown * cols + col] - perc[rowUp * cols + col];
      const edgeMag = Math.min(1, Math.hypot(gx, gy) * 1.65);

      let alphaCode = 0;
      if (edgeMag > profile.edgeThreshold) {
        const angle = ((Math.atan2(gx, -gy) + Math.PI) % Math.PI);
        let dirIdx = 0;
        if (angle < 0.39 || angle >= 2.75) dirIdx = 2;
        else if (angle < 1.18) dirIdx = 1;
        else if (angle < 1.96) dirIdx = 0;
        else dirIdx = 3;
        alphaCode = Math.round((dirIdx + 1) * 0.2 * 255);
      }

      const outIdx = (invRow * cols + col) * 4;
      out[outIdx] = Math.round(toneRgb[idx * 3] * 255);
      out[outIdx + 1] = Math.round(toneRgb[idx * 3 + 1] * 255);
      out[outIdx + 2] = Math.round(toneRgb[idx * 3 + 2] * 255);
      out[outIdx + 3] = alphaCode;
    }
  }

  return out;
}

const sampleScratch = typeof document !== 'undefined' ? document.createElement('canvas') : null;

export function getOrStartPrecomputedSequence(
  signature: string,
  cols: number,
  rows: number,
  profile: SceneArtProfile
): PrecomputedAsciiSequence {
  const existing = seqLru.get(signature);
  if (existing && existing.cols === cols && existing.rows === rows) {
    seqLru.delete(signature);
    seqLru.set(signature, existing);
    return existing;
  }

  if (seqLru.size >= MAX_SEQUENCES && !seqLru.has(signature)) {
    const oldest = seqLru.keys().next().value;
    if (oldest) seqLru.delete(oldest);
  }

  const seq: PrecomputedAsciiSequence = {
    signature,
    cols,
    rows,
    fps: profile.precomputedFps,
    frames: [],
    targetFrameCount: profile.precomputedFrames,
    bakeMs: 0,
    bufferKB: 0,
  };
  seqLru.set(signature, seq);
  return seq;
}

/**
 * Genera de forma progresiva hasta `maxFramesPerCall` fotogramas clave para no congelar
 * el hilo principal mientras arranca la escena.
 */
export function advanceSequenceBake(
  seq: PrecomputedAsciiSequence,
  profile: SceneArtProfile,
  renderFullAtTime: (t: number) => HTMLCanvasElement,
  maxFramesPerCall = 3
): PrecomputedAsciiSequence {
  if (!sampleScratch || seq.frames.length >= seq.targetFrameCount) return seq;

  const t0 = performance.now();
  const loopDuration = 6.0;
  let generated = 0;

  while (seq.frames.length < seq.targetFrameCount && generated < maxFramesPerCall) {
    const idx = seq.frames.length;
    const sampleTime = 0.2 + (idx / seq.targetFrameCount) * loopDuration;
    const srcCanvas = renderFullAtTime(sampleTime);
    const frameBytes = quantizeCanvasToAsciiCellBuffer(
      srcCanvas,
      sampleScratch,
      seq.cols,
      seq.rows,
      profile
    );
    seq.frames.push(frameBytes);
    generated++;
  }

  seq.bakeMs = +(seq.bakeMs + (performance.now() - t0)).toFixed(2);
  seq.bufferKB = Math.round((seq.frames.length * seq.cols * seq.rows * 4) / 1024);
  return seq;
}
