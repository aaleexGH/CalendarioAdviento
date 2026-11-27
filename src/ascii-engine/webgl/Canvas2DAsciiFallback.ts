import { CalibratedGlyphAtlasData } from '../atlas/CalibratedGlyphAtlas';
import { PaletteMode } from './WebGL2AsciiPipeline';

/**
 * Respaldo automático en Canvas 2D cuando WebGL2 no está disponible o se pierde el contexto.
 * Utiliza el mismo Atlas de Glifos Calibrado y conserva color RGB continuo por carácter.
 */
export class Canvas2DAsciiFallback {
  private sampleCanvas: HTMLCanvasElement;
  private sampleCtx: CanvasRenderingContext2D;

  constructor() {
    this.sampleCanvas = document.createElement('canvas');
    const ctx = this.sampleCanvas.getContext('2d', { willReadFrequently: true });
    if (!ctx) throw new Error('No se pudo inicializar Canvas2D fallback');
    this.sampleCtx = ctx;
  }

  public render(
    targetCanvas: HTMLCanvasElement,
    sourceCanvas: HTMLCanvasElement,
    atlas: CalibratedGlyphAtlasData,
    cols: number,
    rows: number,
    paletteMode: PaletteMode = 'truecolor',
    contrast = 1.15
  ): void {
    const ctx = targetCanvas.getContext('2d');
    if (!ctx) return;

    if (this.sampleCanvas.width !== cols || this.sampleCanvas.height !== rows) {
      this.sampleCanvas.width = cols;
      this.sampleCanvas.height = rows;
    }

    // Downsample suave hacia la rejilla lógica
    this.sampleCtx.clearRect(0, 0, cols, rows);
    this.sampleCtx.drawImage(sourceCanvas, 0, 0, cols, rows);
    const data = this.sampleCtx.getImageData(0, 0, cols, rows).data;

    ctx.fillStyle = '#09090D';
    ctx.fillRect(0, 0, targetCanvas.width, targetCanvas.height);

    const cellW = targetCanvas.width / cols;
    const cellH = targetCanvas.height / rows;
    const fontSize = Math.max(5, Math.floor(Math.min(cellW / atlas.glyphAspect, cellH) * 0.98));

    ctx.font = `600 ${fontSize}px ${atlas.fontFamily}`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    const ramp = atlas.ramp;
    const rampMax = ramp.length - 1;

    for (let r = 0; r < rows; r++) {
      const py = (r + 0.5) * cellH;
      for (let c = 0; c < cols; c++) {
        const i = (r * cols + c) * 4;
        const red = data[i];
        const green = data[i + 1];
        const blue = data[i + 2];

        const rawLuma = (0.2126 * red + 0.7152 * green + 0.0722 * blue) / 255;
        const maxCh = Math.max(red, green, blue) / 255;
        const perceptual = rawLuma * 0.28 + maxCh * 0.72;
        if (perceptual < 0.04) continue;

        const luma = Math.min(1, Math.pow(perceptual, 1 / Math.max(0.5, contrast)) * 1.08);
        const ch = ramp[Math.min(rampMax, Math.round(luma * rampMax))];
        if (ch === ' ') continue;

        if (paletteMode === 'tokyo_ghoul') {
          ctx.fillStyle = luma > 0.68 ? '#E6E1DC' : luma > 0.36 ? '#D62839' : '#8B0015';
        } else if (paletteMode === 'manga_ink') {
          const isRed = red - Math.max(green, blue) > 55;
          ctx.fillStyle = isRed ? '#D62839' : '#E6E1DC';
        } else if (paletteMode === 'gold_ash') {
          ctx.fillStyle = luma > 0.5 ? '#B89B59' : '#7D6D62';
        } else {
          ctx.fillStyle = `rgb(${Math.min(255, Math.round(red * 1.15))}, ${Math.min(
            255,
            Math.round(green * 1.15)
          )}, ${Math.min(255, Math.round(blue * 1.15))})`;
        }

        ctx.fillText(ch, (c + 0.5) * cellW, py);
      }
    }
  }
}
