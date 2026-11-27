/**
 * Atlas de Glifos Calibrado de Alta Definición (Fase VI).
 * - Fuente JetBrains Mono en negrita ligera (600) con resolución 44px por celda.
 * - Mide cobertura real de tinta de caracteres imprimibles (32..126) para construir
 *   una rampa uniforme de 32 glifos sin saltos tonales + strip direccional Sobel (| / - \).
 */

export interface MeasuredGlyph {
  char: string;
  density: number;
}

export interface CalibratedGlyphAtlasData {
  ramp: string;
  measured: MeasuredGlyph[];
  edgeChars: string[];
  densityCanvas: HTMLCanvasElement;
  edgeCanvas: HTMLCanvasElement;
  cellW: number;
  cellH: number;
  glyphAspect: number;
  fontFamily: string;
}

const FONT_FAMILY = '"JetBrains Mono", "Fira Code", "Consolas", monospace';
const EDGE_CHARS = ['|', '/', '-', '\\'];

const CANDIDATE_CHARS =
  " .'`^\",:;Il!i~+_-?][}{1)(|/tfjrxnuvczXYUJCLQ0OZmwqpdbkhao*#MW&8%B@$";

let cachedAtlas: CalibratedGlyphAtlasData | null = null;

export function measureFontGlyphDensities(
  chars: string = CANDIDATE_CHARS,
  fontSize = 36
): { glyphs: MeasuredGlyph[]; glyphAspect: number } {
  const probe = document.createElement('canvas');
  const ctx = probe.getContext('2d', { willReadFrequently: true });
  if (!ctx) {
    return {
      glyphs: " .,:;-=+*#%@".split('').map((c, i, arr) => ({ char: c, density: i / arr.length })),
      glyphAspect: 0.59,
    };
  }

  ctx.font = `600 ${fontSize}px ${FONT_FAMILY}`;
  const metrics = ctx.measureText('M');
  const measuredW = Math.max(14, Math.ceil(metrics.width));
  const cellW = measuredW + 4;
  const cellH = Math.ceil(fontSize * 1.22);
  const glyphAspect = measuredW / cellH;

  probe.width = cellW;
  probe.height = cellH;

  const uniqueChars = Array.from(new Set(chars.split('')));
  const results: MeasuredGlyph[] = [];
  let maxDensity = 0.0001;

  for (const ch of uniqueChars) {
    if (ch === ' ') {
      results.push({ char: ' ', density: 0 });
      continue;
    }
    ctx.clearRect(0, 0, cellW, cellH);
    ctx.font = `600 ${fontSize}px ${FONT_FAMILY}`;
    ctx.fillStyle = '#ffffff';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(ch, cellW * 0.5, cellH * 0.52);

    const data = ctx.getImageData(0, 0, cellW, cellH).data;
    let sum = 0;
    for (let i = 3; i < data.length; i += 4) {
      sum += data[i];
    }
    const density = sum / (cellW * cellH * 255);
    if (density > maxDensity) maxDensity = density;
    results.push({ char: ch, density });
  }

  const normalized = results
    .map((g) => ({
      char: g.char,
      density: g.char === ' ' ? 0 : g.density / maxDensity,
    }))
    .sort((a, b) => a.density - b.density);

  return { glyphs: normalized, glyphAspect };
}

function selectUniformRamp(sorted: MeasuredGlyph[], targetCount = 32): MeasuredGlyph[] {
  const picked: MeasuredGlyph[] = [{ char: ' ', density: 0 }];
  const nonSpace = sorted.filter((g) => g.char !== ' ');
  if (nonSpace.length === 0) return picked;

  for (let i = 1; i < targetCount; i++) {
    const targetD = i / (targetCount - 1);
    let best = nonSpace[0];
    let bestDiff = Infinity;
    for (const item of nonSpace) {
      const alreadyUsed = picked.some((p) => p.char === item.char);
      const diff = Math.abs(item.density - targetD) + (alreadyUsed ? 0.08 : 0);
      if (diff < bestDiff) {
        bestDiff = diff;
        best = item;
      }
    }
    picked.push(best);
  }

  return picked;
}

function buildStripCanvas(
  chars: string[],
  cellW: number,
  cellH: number,
  fontSize: number
): HTMLCanvasElement {
  const canvas = document.createElement('canvas');
  canvas.width = Math.max(1, cellW * chars.length);
  canvas.height = cellH;

  const ctx = canvas.getContext('2d');
  if (!ctx) return canvas;

  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.font = `600 ${fontSize}px ${FONT_FAMILY}`;
  ctx.fillStyle = '#ffffff';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  for (let i = 0; i < chars.length; i++) {
    const ch = chars[i];
    if (ch === ' ') continue;
    ctx.fillText(ch, (i + 0.5) * cellW, cellH * 0.52);
  }

  return canvas;
}

export function getCalibratedGlyphAtlas(): CalibratedGlyphAtlasData {
  if (cachedAtlas) return cachedAtlas;

  const atlasFontSize = 36;
  const { glyphs, glyphAspect: rawAspect } = measureFontGlyphDensities(CANDIDATE_CHARS, atlasFontSize);
  const glyphAspect = Math.min(0.62, Math.max(0.55, rawAspect));
  const selected = selectUniformRamp(glyphs, 32);
  const ramp = selected.map((g) => g.char).join('');

  const cellH = 44;
  const cellW = Math.max(24, Math.round(cellH * glyphAspect));

  const densityCanvas = buildStripCanvas(ramp.split(''), cellW, cellH, atlasFontSize);
  const edgeCanvas = buildStripCanvas(EDGE_CHARS, cellW, cellH, atlasFontSize);

  cachedAtlas = {
    ramp,
    measured: selected,
    edgeChars: EDGE_CHARS,
    densityCanvas,
    edgeCanvas,
    cellW,
    cellH,
    glyphAspect,
    fontFamily: FONT_FAMILY,
  };

  return cachedAtlas;
}
