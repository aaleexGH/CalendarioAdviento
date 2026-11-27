import { clamp } from '../core/mathUtils';

interface ParticleSpec {
  xFrac: number;
  yFrac: number;
  speed: number;
  size: number;
  phase: number;
  kind: number;
}

const POLLEN_POOL: ParticleSpec[] = Array.from({ length: 48 }, (_, i) => ({
  xFrac: ((i * 37) % 100) / 100,
  yFrac: ((i * 61) % 100) / 100,
  speed: 0.25 + (i % 6) * 0.08,
  size: i % 4 === 0 ? 2.4 : 1.5,
  phase: i * 0.9,
  kind: i % 3,
}));

function drawSixPetalLily(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  radius: number,
  tiltRad: number,
  pal: {
    tip: string;
    mid: string;
    core: string;
    vein: string;
    stamen: string;
  },
  time: number,
  seed: number,
  scaleX = 1.0,
  scaleY = 0.88
): void {
  const sway = Math.sin(time * 0.85 + seed) * 0.025;
  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(scaleX, scaleY);
  ctx.rotate(tiltRad + sway);

  const count = 6;
  // Silueta de recorte oscuro completo alrededor del lirio completo para separar flores solapadas
  ctx.fillStyle = '#020205';
  for (let i = 0; i < count; i++) {
    const a = (i / count) * Math.PI * 2 - Math.PI * 0.5;
    const pLen = radius * 1.12;
    const pWid = radius * 0.31;
    ctx.save();
    ctx.rotate(a);
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.bezierCurveTo(-pWid, pLen * 0.25, -pWid * 0.88, pLen * 0.78, 0, pLen);
    ctx.bezierCurveTo(pWid * 0.88, pLen * 0.78, pWid, pLen * 0.25, 0, 0);
    ctx.fill();
    ctx.restore();
  }

  for (let pass = 0; pass < 2; pass++) {
    // pass 0 = sépalos traseros (índices impares), pass 1 = pétalos delanteros (pares)
    for (let i = pass; i < count; i += 2) {
      const a = (i / count) * Math.PI * 2 - Math.PI * 0.5;
      const pLen = radius * (pass === 0 ? 0.92 : 1.02);
      const pWid = radius * (pass === 0 ? 0.22 : 0.255);

      ctx.save();
      ctx.rotate(a);

      // Borde oscuro separador entre pétalos para nitidez extrema en ASCII
      ctx.fillStyle = '#020205';
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.bezierCurveTo(-pWid * 1.16, pLen * 0.26, -pWid * 0.98, pLen * 0.78, 0, pLen * 1.05);
      ctx.bezierCurveTo(pWid * 0.98, pLen * 0.78, pWid * 1.16, pLen * 0.26, 0, 0);
      ctx.fill();

      // Gradiente volumétrico del pétalo sin saturar a blanco uniforme
      const grad = ctx.createLinearGradient(0, 0, 0, pLen);
      grad.addColorStop(0, pal.core);
      grad.addColorStop(0.46, pal.mid);
      grad.addColorStop(0.92, pal.tip);
      grad.addColorStop(1, '#ede5dd');

      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.moveTo(0, radius * 0.04);
      ctx.bezierCurveTo(-pWid, pLen * 0.25, -pWid * 0.85, pLen * 0.74, 0, pLen);
      ctx.bezierCurveTo(pWid * 0.85, pLen * 0.74, pWid, pLen * 0.25, 0, radius * 0.04);
      ctx.closePath();
      ctx.fill();

      // Nervio central luminoso del pétalo + punteado orgánico en la garganta
      ctx.strokeStyle = pal.vein;
      ctx.lineWidth = Math.max(1.2, radius * 0.032);
      ctx.beginPath();
      ctx.moveTo(0, radius * 0.09);
      ctx.lineTo(0, pLen * 0.84);
      ctx.stroke();

      ctx.fillStyle = '#190408';
      for (let d = 0; d < 4; d++) {
        const dy = pLen * (0.18 + d * 0.08);
        const dx = (d % 2 === 0 ? -1 : 1) * pWid * 0.16;
        ctx.fillRect(dx - 1.2, dy - 1.2, 2.4, 2.4);
      }

      ctx.restore();
    }
  }

  // Corazón estelar y 6 estambres con anteras doradas vivas
  const heartGrad = ctx.createRadialGradient(0, 0, 1, 0, 0, radius * 0.22);
  heartGrad.addColorStop(0, '#fff7cc');
  heartGrad.addColorStop(0.55, pal.stamen);
  heartGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = heartGrad;
  ctx.beginPath();
  ctx.arc(0, 0, radius * 0.22, 0, Math.PI * 2);
  ctx.fill();

  for (let s = 0; s < 6; s++) {
    const sa = (s / 6) * Math.PI * 2 + 0.25;
    const sLen = radius * 0.42;
    const sx = Math.cos(sa) * sLen;
    const sy = Math.sin(sa) * sLen;
    ctx.strokeStyle = '#ffefbb';
    ctx.lineWidth = Math.max(1.0, radius * 0.02);
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(sx, sy);
    ctx.stroke();

    ctx.fillStyle = '#d48224';
    ctx.beginPath();
    ctx.ellipse(sx, sy, Math.max(2.2, radius * 0.048), Math.max(1.2, radius * 0.026), sa + 0.4, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.restore();
}

/**
 * Motor Botánico 3D Procedural de Alta Definición (Fase VI).
 * Diseñado específicamente para renderizarse en ASCII puro sin nieblas difusas:
 * - Demo A / Día 23: Ramo compacto y exuberante de lirios 3D multicolor (fiel al estándar visual de referencia).
 * - Demo B / Día 02: Lycoris radiata esbelta, pétalos recurvados carmesí de alto contraste y 14 estambres arqueados.
 */
export class Botanical3DSource {
  public static paintDemoBouquet3D(
    ctx: CanvasRenderingContext2D,
    w: number,
    h: number,
    time: number,
    particleScale = 1.0,
    stormSparks = false
  ): void {
    const cx = w * 0.5;
    const unit = Math.min(w, h);

    ctx.save();
    // Negro abisal puro para máxima separación de los glifos florales
    ctx.fillStyle = '#020205';
    ctx.fillRect(0, 0, w, h);

    // Estrellas / polvo estelar puntual nítido en el vacío exterior
    const stars = Math.round((stormSparks ? 38 : 26) * particleScale);
    for (let i = 0; i < stars; i++) {
      const p = POLLEN_POOL[i % POLLEN_POOL.length];
      const sx = p.xFrac * w;
      const sy = ((p.yFrac - time * 0.02 * p.speed + 1) % 1) * h;
      const distX = Math.abs(sx - cx) / (unit * 0.45);
      if (distX > 0.72 || sy < h * 0.14) {
        const blink = 0.5 + 0.5 * Math.sin(time * 2.2 + p.phase);
        ctx.fillStyle =
          stormSparks && p.kind === 0
            ? `rgba(255, 195, 110, ${0.45 + blink * 0.5})`
            : `rgba(248, 244, 238, ${0.35 + blink * 0.55})`;
        ctx.fillRect(sx, sy, p.size, p.size);
      }
    }

    // Haz denso de tallos y hojas verdes cruzadas en el tercio inferior (como en la referencia)
    const stemBaseY = h * 0.9;
    for (let s = -7; s <= 7; s++) {
      const spreadX = s * unit * 0.022;
      const topX = cx + s * unit * 0.036 + Math.sin(time * 0.9 + s) * 2.5;
      const topY = h * (0.48 + (Math.abs(s) % 3) * 0.06);
      const grad = ctx.createLinearGradient(cx + spreadX, stemBaseY, topX, topY);
      grad.addColorStop(0, '#144d1d');
      grad.addColorStop(0.5, '#3ab546');
      grad.addColorStop(1, '#9bf57e');

      ctx.strokeStyle = grad;
      ctx.lineWidth = Math.max(2.6, unit * 0.013);
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(cx + spreadX * 1.15, stemBaseY);
      ctx.quadraticCurveTo(cx + spreadX * 0.4, h * 0.72, topX, topY);
      ctx.stroke();

      // Hojas lanceoladas brillantes intercaladas
      if (Math.abs(s) % 2 === 1) {
        ctx.fillStyle = s % 3 === 0 ? '#6ce65c' : '#268033';
        ctx.beginPath();
        ctx.moveTo(cx + spreadX * 0.9, h * 0.79);
        ctx.quadraticCurveTo(
          cx + spreadX * 2.4,
          h * 0.68,
          cx + spreadX * 2.75,
          h * 0.6
        );
        ctx.quadraticCurveTo(
          cx + spreadX * 1.35,
          h * 0.73,
          cx + spreadX * 0.9,
          h * 0.79
        );
        ctx.fill();
      }
    }

    // Ramillete compacto de 10 lirios 3D superpuestos (orden trasero -> delantero)
    const lilies: {
      ox: number;
      oy: number;
      r: number;
      rot: number;
      sx?: number;
      sy?: number;
      pal: { tip: string; mid: string; core: string; vein: string; stamen: string };
    }[] = [
      // 1. Corona superior ámbar-champagne
      {
        ox: 0.01,
        oy: 0.13,
        r: 0.13,
        rot: 0.1,
        pal: { tip: '#f0ccaa', mid: '#ba774a', core: '#521e10', vein: '#faebdc', stamen: '#f0c45e' },
      },
      // 2. Lirio superior izquierdo marfil-blanco
      {
        ox: -0.17,
        oy: 0.2,
        r: 0.15,
        rot: -0.48,
        pal: { tip: '#e6e2da', mid: '#b5b1a8', core: '#453e2b', vein: '#ffffff', stamen: '#e8b954' },
      },
      // 3. Lirio superior derecho oro cálido
      {
        ox: 0.18,
        oy: 0.21,
        r: 0.15,
        rot: 0.56,
        pal: { tip: '#f2df74', mid: '#bd8f1e', core: '#4d3404', vein: '#fff5c8', stamen: '#ffd65c' },
      },
      // 4. Lirio medio izquierdo amarillo dorado vivo
      {
        ox: -0.25,
        oy: 0.36,
        r: 0.165,
        rot: -0.72,
        pal: { tip: '#f4d658', mid: '#c98e16', core: '#4f2c04', vein: '#ffefb4', stamen: '#ffc83d' },
      },
      // 5. Lirio medio derecho púrpura/borgoña intenso
      {
        ox: 0.25,
        oy: 0.37,
        r: 0.165,
        rot: 0.7,
        pal: { tip: '#e65b94', mid: '#8f1343', core: '#2b0310', vein: '#ffc4dc', stamen: '#f4ce72' },
      },
      // 6. HÉROE SUPERIOR: gran lirio rojo carmesí vibrante
      {
        ox: 0.0,
        oy: 0.27,
        r: 0.195,
        rot: 0.02,
        pal: { tip: '#f53646', mid: '#ab0919', core: '#380207', vein: '#ffb0ba', stamen: '#f6d06f' },
      },
      // 7. Lirio inferior izquierdo amarillo lima cálido
      {
        ox: -0.21,
        oy: 0.58,
        r: 0.145,
        rot: -0.42,
        pal: { tip: '#f2e068', mid: '#c4a120', core: '#403705', vein: '#fff6c2', stamen: '#ffd95e' },
      },
      // 8. Lirio inferior derecho rojo vino oscuro
      {
        ox: 0.23,
        oy: 0.59,
        r: 0.145,
        rot: 0.45,
        pal: { tip: '#d43341', mid: '#700814', core: '#240205', vein: '#f79aa7', stamen: '#f2c166' },
      },
      // 9. Lirio frontal izquierdo fucsia-rosa luminoso
      {
        ox: -0.125,
        oy: 0.45,
        r: 0.18,
        rot: -0.26,
        pal: { tip: '#f27cc2', mid: '#c72178', core: '#420526', vein: '#ffd4ec', stamen: '#f5d273' },
      },
      // 10. Lirio frontal derecho blanco-perla luminoso
      {
        ox: 0.135,
        oy: 0.46,
        r: 0.18,
        rot: 0.26,
        pal: { tip: '#e8e4dc', mid: '#bdb9b0', core: '#4f4735', vein: '#ffffff', stamen: '#ebbe58' },
      },
      // 11. Lirio frontal inferior melocotón-champagne
      {
        ox: 0.0,
        oy: 0.59,
        r: 0.17,
        rot: 0.06,
        pal: { tip: '#f2d3ba', mid: '#c28357', core: '#4d2210', vein: '#faede1', stamen: '#f2d070' },
      },
    ];

    for (let idx = 0; idx < lilies.length; idx++) {
      const f = lilies[idx];
      drawSixPetalLily(
        ctx,
        cx + f.ox * unit,
        h * f.oy,
        f.r * unit,
        f.rot,
        f.pal,
        time,
        idx * 1.1,
        f.sx ?? 1.04,
        f.sy ?? 0.92
      );
    }

    ctx.restore();
  }

  /**
   * Demo B & Día 02: Lycoris radiata esbelta sin nieblas difusas.
   * Fondo #020205 limpio, pétalos carmesí recurvados nítidos con contorno blanco-rosa
   * y 14 estambres largos con puntas doradas luminosas.
   */
  public static paintDemoLycoris3D(
    ctx: CanvasRenderingContext2D,
    w: number,
    h: number,
    time: number,
    particleScale = 1.0
  ): void {
    const cx = w * 0.5;
    const sway = Math.sin(time * 0.9) * w * 0.008;
    const headY = h * 0.42;
    const r = Math.min(w, h) * 0.34;

    ctx.save();
    ctx.fillStyle = '#020205';
    ctx.fillRect(0, 0, w, h);

    // Base rocosa sutil cubierta de escarcha invernal abajo
    const baseGrad = ctx.createLinearGradient(0, h * 0.84, 0, h);
    baseGrad.addColorStop(0, 'rgba(0,0,0,0)');
    baseGrad.addColorStop(0.5, 'rgba(130, 50, 68, 0.35)');
    baseGrad.addColorStop(1, '#322933');
    ctx.fillStyle = baseGrad;
    ctx.beginPath();
    ctx.ellipse(cx, h * 0.92, w * 0.24, h * 0.06, 0, Math.PI, Math.PI * 2);
    ctx.fill();

    // Tallo único esbelto y bien definido
    const stemGrad = ctx.createLinearGradient(cx, h * 0.9, cx + sway, headY);
    stemGrad.addColorStop(0, '#2a6144');
    stemGrad.addColorStop(0.55, '#4c8e63');
    stemGrad.addColorStop(1, '#c8606b');
    ctx.strokeStyle = stemGrad;
    ctx.lineWidth = clamp(w * 0.011, 3.2, 6.2);
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(cx - sway * 0.2, h * 0.9);
    ctx.quadraticCurveTo(cx + sway * 0.35, h * 0.66, cx + sway, headY + r * 0.05);
    ctx.stroke();

    // Sombra/filete oscuro que recorta el tallo sobre fondo
    ctx.strokeStyle = '#ffd5db';
    ctx.lineWidth = 1.1;
    ctx.beginPath();
    ctx.moveTo(cx + 1.5, h * 0.86);
    ctx.quadraticCurveTo(cx + sway * 0.35 + 1.5, h * 0.66, cx + sway + 1.5, headY + r * 0.1);
    ctx.stroke();

    const hx = cx + sway;
    const hy = headY;

    // 7 estambres larguísimos en arco hacia izquierda y 7 hacia derecha (silhouette inconfundible)
    for (let i = 0; i < 14; i++) {
      const side = i < 7 ? -1 : 1;
      const idxSide = i % 7;
      const arcSpread = 0.24 + idxSide * 0.2;
      const tipX = hx + side * r * (0.68 + Math.sin(idxSide * 0.7) * 0.45);
      const tipY = hy - r * (0.66 - idxSide * 0.16) + Math.sin(time * 1.4 + i) * 2.5;
      const ctrlX = hx + side * r * (0.28 + arcSpread * 0.32);
      const ctrlY = hy + r * (0.14 - idxSide * 0.04);

      const stGrad = ctx.createLinearGradient(hx, hy, tipX, tipY);
      stGrad.addColorStop(0, '#ff354b');
      stGrad.addColorStop(0.75, '#ff8e99');
      stGrad.addColorStop(1, '#fff3bf');

      ctx.strokeStyle = stGrad;
      ctx.lineWidth = Math.max(1.5, r * 0.02);
      ctx.beginPath();
      ctx.moveTo(hx, hy + r * 0.05);
      ctx.quadraticCurveTo(ctrlX, ctrlY, tipX, tipY);
      ctx.stroke();

      // Antera dorada luminosa en la punta
      ctx.fillStyle = '#ffe994';
      ctx.beginPath();
      ctx.ellipse(tipX, tipY, Math.max(2.6, r * 0.036), Math.max(1.4, r * 0.02), side * 0.5, 0, Math.PI * 2);
      ctx.fill();
    }

    // Corona central de 8 pétalos recurvados carmesí con borde claro separador (cero halos difusos)
    for (let i = 0; i < 8; i++) {
      const angle = ((i / 7) - 0.5) * Math.PI * 1.18 + Math.sin(time * 0.9 + i) * 0.03;
      const pLen = r * (0.62 + (i % 2) * 0.12);
      const sideSign = angle >= 0 ? 1 : -1;

      ctx.save();
      ctx.translate(hx, hy);
      ctx.rotate(angle);

      // Separación oscura limpia alrededor del pétalo
      ctx.fillStyle = '#020205';
      ctx.beginPath();
      ctx.moveTo(-4, 0);
      ctx.bezierCurveTo(-11, -pLen * 0.45, sideSign * 14, -pLen * 0.85, sideSign * 26, -pLen * 0.78);
      ctx.bezierCurveTo(sideSign * 11, -pLen * 0.96, 8, -pLen * 0.55, 5, 0);
      ctx.fill();

      const pGrad = ctx.createLinearGradient(0, 0, sideSign * 18, -pLen);
      pGrad.addColorStop(0, '#850615');
      pGrad.addColorStop(0.5, '#eb1e36');
      pGrad.addColorStop(0.88, '#ff5f70');
      pGrad.addColorStop(1, '#ffe1e6');

      ctx.fillStyle = pGrad;
      ctx.beginPath();
      ctx.moveTo(-3.2, 0);
      ctx.bezierCurveTo(-9, -pLen * 0.42, sideSign * 10, -pLen * 0.82, sideSign * 22, -pLen * 0.74);
      ctx.bezierCurveTo(sideSign * 10, -pLen * 0.91, 5, -pLen * 0.5, 3.6, 0);
      ctx.closePath();
      ctx.fill();

      // Filo de luz superior sobre la curvatura del pétalo
      ctx.strokeStyle = '#ffccd4';
      ctx.lineWidth = Math.max(1.1, r * 0.016);
      ctx.beginPath();
      ctx.moveTo(0, -4);
      ctx.quadraticCurveTo(sideSign * 6, -pLen * 0.68, sideSign * 20, -pLen * 0.75);
      ctx.stroke();

      ctx.restore();
    }

    // Copos y chispas puntuales nítidos alrededor (cero manchas grandes)
    const count = Math.round(18 * particleScale);
    for (let i = 0; i < count; i++) {
      const p = POLLEN_POOL[i % POLLEN_POOL.length];
      const px = p.xFrac * w;
      const py = ((p.yFrac + time * 0.05 * p.speed) % 1) * h;
      if (Math.hypot(px - hx, py - hy) > r * 0.9) {
        ctx.fillStyle = i % 3 === 0 ? '#ffd778' : i % 2 === 0 ? '#ff5266' : '#e8e3de';
        ctx.fillRect(px, py, p.size, p.size);
      }
    }

    ctx.restore();
  }
}
