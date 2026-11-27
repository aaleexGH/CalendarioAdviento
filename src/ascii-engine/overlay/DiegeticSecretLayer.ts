import { CalibratedGlyphAtlasData } from '../atlas/CalibratedGlyphAtlas';

export interface DiegeticCodeOverlaySpec {
  /** Posición X normalizada (0..1) dentro del lienzo */
  nx: number;
  /** Posición Y normalizada (0..1) dentro del lienzo */
  ny: number;
  /** Texto exacto del código secreto integrado en la escena */
  text: string;
  /** Color al estar resaltado */
  color: string;
}

/**
 * Capa Controlada de Glifos para Códigos Secretos (Post-shader).
 * Alinea cada uno de los 24 códigos de Yaiza con la composición exacta de Fase IV
 * manteniendo 100% de legibilidad desde calidad Baja hasta móvil 320px.
 */
export class DiegeticSecretLayer {
  public static getSpecsForScene(day: number, revealed: boolean): DiegeticCodeOverlaySpec[] {
    const gold = revealed ? '#F7D77E' : '#D6BC78';
    const warm = revealed ? '#FFFFFF' : '#E6E1DC';

    switch (day) {
      case 1:
        return [{ nx: 0.5, ny: 0.87, text: revealed ? '~ [ 89 ] ~' : '~ . 89 . ~', color: gold }];
      case 2:
        return [{ nx: 0.5, ny: 0.14, text: revealed ? '* [ 65 ] *' : '*  65  *', color: gold }];
      case 3:
        return [
          { nx: 0.2, ny: 0.45, text: '0100', color: gold },
          { nx: 0.8, ny: 0.45, text: '1001', color: gold },
          ...(revealed ? [{ nx: 0.5, ny: 0.85, text: '[ 01001001 = 73 ]', color: warm }] : []),
        ];
      case 4:
        return [{ nx: 0.5, ny: 0.86, text: '[YZ-0x5A]', color: gold }];
      case 5:
        return [{ nx: 0.5, ny: 0.85, text: revealed ? '[ 0x41 ]' : '* 0x41 *', color: gold }];
      case 6:
        return [
          { nx: 0.25, ny: 0.5, text: '[8]', color: gold },
          { nx: 0.75, ny: 0.5, text: '[9]', color: gold },
        ];
      case 7:
        return [{ nx: 0.5, ny: 0.85, text: '< 0x4F >', color: gold }];
      case 8:
        return [
          { nx: 0.26, ny: 0.34, text: '0101', color: gold },
          { nx: 0.74, ny: 0.34, text: '0100', color: gold },
        ];
      case 9:
        return [{ nx: 0.7, ny: 0.24, text: revealed ? '[ 69 ]' : '* 69 *', color: gold }];
      case 10:
        return [{ nx: 0.5, ny: 0.85, text: '[ 069 KM/H ]', color: gold }];
      case 11:
        return [{ nx: 0.5, ny: 0.84, text: '0x4C', color: gold }];
      case 12:
        return [
          { nx: 0.19, ny: 0.13, text: '0', color: gold },
          { nx: 0.28, ny: 0.1, text: '1', color: gold },
          { nx: 0.37, ny: 0.13, text: '0', color: gold },
          { nx: 0.46, ny: 0.1, text: '0', color: gold },
          { nx: 0.54, ny: 0.13, text: '0', color: gold },
          { nx: 0.63, ny: 0.1, text: '1', color: gold },
          { nx: 0.72, ny: 0.13, text: '0', color: gold },
          { nx: 0.81, ny: 0.1, text: '1', color: gold },
        ];
      case 13:
        return [{ nx: 0.5, ny: 0.85, text: '[71]', color: gold }];
      case 14:
        return [{ nx: 0.5, ny: 0.85, text: '[ 0x49 ]', color: gold }];
      case 15:
        return [{ nx: 0.5, ny: 0.85, text: '[ 082 ]', color: gold }];
      case 16:
        return [{ nx: 0.5, ny: 0.84, text: '01001001', color: gold }];
      case 17:
        return [
          { nx: 0.38, ny: 0.85, text: '[6]', color: gold },
          { nx: 0.62, ny: 0.85, text: '[5]', color: gold },
        ];
      case 18:
        return [{ nx: 0.5, ny: 0.85, text: '[ 0x53 ]', color: gold }];
      case 19:
        return [
          { nx: 0.36, ny: 0.18, text: '(0)', color: gold },
          { nx: 0.5, ny: 0.18, text: '(7)', color: gold },
          { nx: 0.64, ny: 0.18, text: '(3)', color: gold },
        ];
      case 20:
        return [{ nx: 0.5, ny: 0.85, text: revealed ? '[ 69 ]' : '~ 69 ~', color: gold }];
      case 21:
        return [{ nx: 0.5, ny: 0.85, text: '[ 0x4D ]', color: gold }];
      case 22:
        return [{ nx: 0.5, ny: 0.14, text: '01010000', color: gold }];
      case 23:
        return [{ nx: 0.5, ny: 0.87, text: '[ 0x52 ]', color: gold }];
      case 24:
        return [{ nx: 0.5, ny: 0.13, text: '* [ 69 ] *', color: gold }];
      default:
        return [];
    }
  }

  public static renderToOverlay(
    overlayCanvas: HTMLCanvasElement,
    day: number,
    cols: number,
    rows: number,
    atlas: CalibratedGlyphAtlasData,
    revealed: boolean
  ): void {
    const ctx = overlayCanvas.getContext('2d');
    if (!ctx) return;

    const w = overlayCanvas.width;
    const h = overlayCanvas.height;
    ctx.clearRect(0, 0, w, h);

    const specs = this.getSpecsForScene(day, revealed);
    if (specs.length === 0) return;

    const cellW = w / cols;
    const cellH = h / rows;
    const fontSize = Math.max(12, Math.round(Math.min(cellW / atlas.glyphAspect, cellH) * 1.12));

    ctx.font = `700 ${fontSize}px ${atlas.fontFamily}`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    for (const spec of specs) {
      const col = Math.round(spec.nx * cols);
      const row = Math.round(spec.ny * rows);
      const px = (col + 0.5) * cellW;
      const py = (row + 0.5) * cellH;

      const textW = ctx.measureText(spec.text).width;
      const padX = Math.max(8, cellW * 0.85);
      const padY = Math.max(4, cellH * 0.45);
      ctx.fillStyle = 'rgba(9, 9, 13, 0.86)';
      ctx.fillRect(
        px - textW * 0.5 - padX * 0.5,
        py - fontSize * 0.5 - padY * 0.35,
        textW + padX,
        fontSize + padY * 0.7
      );

      ctx.fillStyle = spec.color;
      ctx.fillText(spec.text, px, py);
    }
  }
}
