import { clamp, smoothstep } from '../core/mathUtils';
import { getInternalSourceImage, SourceArtKey } from './InternalArtLoader';

/**
 * Artista Digital Multicapa para Composiciones Anime, Símbolos Cinematográficos y Fuentes Mejoradas.
 * Prioriza el reconocimiento visual inmediato sobre fondo negro puro (#030306) antes de
 * cuantizar a caracteres ASCII de alta definición.
 */
export class AnimePortraitArtist {
  /**
   * Renderiza una ilustración fuente interna (`public/art/sources/`) realzando sujeto,
   * rostros y contornos mediante pre-ecualización suave y halo focal sin apagar la imagen.
   */
  public static paintEnhancedSourceArtwork(
    ctx: CanvasRenderingContext2D,
    w: number,
    h: number,
    key: SourceArtKey,
    fitMode: 'contain' | 'cover' = 'contain',
    zoomBase = 1.04,
    focalY = 0.5
  ): boolean {
    const img = getInternalSourceImage(key);
    if (!img) return false;

    const imgAspect = img.naturalWidth / Math.max(1, img.naturalHeight);
    const viewAspect = w / h;
    let drawW: number;
    let drawH: number;

    if (fitMode === 'cover') {
      if (imgAspect > viewAspect) {
        drawH = h * zoomBase;
        drawW = drawH * imgAspect;
      } else {
        drawW = w * zoomBase;
        drawH = drawW / imgAspect;
      }
    } else {
      if (imgAspect > viewAspect) {
        drawW = w * zoomBase;
        drawH = drawW / imgAspect;
      } else {
        drawH = h * zoomBase;
        drawW = drawH * imgAspect;
      }
    }

    const dx = (w - drawW) * 0.5;
    const dy = (h - drawH) * focalY;

    ctx.save();
    // Contraste y nitidez limpios sin sobreexponer ni crear velos blancos
    ctx.filter = 'brightness(1.16) contrast(1.18) saturate(1.18)';
    ctx.drawImage(img, dx, dy, drawW, drawH);

    ctx.globalCompositeOperation = 'screen';
    ctx.globalAlpha = 0.14;
    ctx.drawImage(img, dx, dy, drawW, drawH);
    ctx.filter = 'none';

    // Viñeta únicamente en los extremos exteriores (< 12% del borde) dejando el sujeto intacto
    ctx.globalCompositeOperation = 'source-over';
    ctx.globalAlpha = 1;
    const vig = ctx.createRadialGradient(
      w * 0.5,
      h * 0.48,
      Math.min(w, h) * 0.46,
      w * 0.5,
      h * 0.5,
      w * 0.68
    );
    vig.addColorStop(0, 'rgba(2, 2, 5, 0)');
    vig.addColorStop(0.78, 'rgba(2, 2, 5, 0.2)');
    vig.addColorStop(1, 'rgba(2, 2, 5, 0.92)');
    ctx.fillStyle = vig;
    ctx.fillRect(0, 0, w, h);
    ctx.restore();

    return true;
  }

  /** D05 · Los Juegos del Hambre: Emblema escultórico del Sinsajo dorado */
  public static paintMockingjayHero(ctx: CanvasRenderingContext2D, w: number, h: number): void {
    const cx = w * 0.5;
    const cy = h * 0.47;
    const r = Math.min(w, h) * 0.36;

    ctx.save();
    // Halo ámbar-carmesí detrás del broche
    const bg = ctx.createRadialGradient(cx, cy, r * 0.15, cx, cy, r * 1.45);
    bg.addColorStop(0, 'rgba(248, 210, 118, 0.48)');
    bg.addColorStop(0.55, 'rgba(180, 32, 48, 0.24)');
    bg.addColorStop(1, 'rgba(3, 3, 6, 0)');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, w, h);

    // Anillo exterior biselado dorado brillante
    const ringGrad = ctx.createLinearGradient(cx - r, cy - r, cx + r, cy + r);
    ringGrad.addColorStop(0, '#fff2c2');
    ringGrad.addColorStop(0.45, '#e2b659');
    ringGrad.addColorStop(0.75, '#a87d2e');
    ringGrad.addColorStop(1, '#ffe9a6');
    ctx.strokeStyle = ringGrad;
    ctx.lineWidth = Math.max(8, r * 0.085);
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.stroke();

    // Flecha diagonal de punta afilada y emplumado izquierdo
    ctx.strokeStyle = '#f7ecd5';
    ctx.lineWidth = Math.max(4, r * 0.045);
    ctx.beginPath();
    ctx.moveTo(cx - r * 1.18, cy + r * 0.44);
    ctx.lineTo(cx + r * 1.18, cy - r * 0.44);
    ctx.stroke();

    ctx.fillStyle = '#ffe394';
    ctx.beginPath();
    ctx.moveTo(cx + r * 1.28, cy - r * 0.48);
    ctx.lineTo(cx + r * 1.0, cy - r * 0.5);
    ctx.lineTo(cx + r * 1.06, cy - r * 0.3);
    ctx.closePath();
    ctx.fill();

    // Plumas traseras de la flecha
    for (let f = -1; f <= 1; f += 2) {
      ctx.beginPath();
      ctx.moveTo(cx - r * 1.05, cy + r * 0.39);
      ctx.lineTo(cx - r * 1.25, cy + r * (0.4 + f * 0.12));
      ctx.lineTo(cx - r * 0.92, cy + r * (0.35 + f * 0.07));
      ctx.closePath();
      ctx.fill();
    }

    // Alas detalladas del Sinsajo (6 plumas con separación nítida)
    for (let feather = 0; feather < 6; feather++) {
      const sp = feather * 0.145;
      // Ala izquierda (en arco abierto)
      ctx.fillStyle = feather % 2 === 0 ? '#f0c665' : '#cfa042';
      ctx.strokeStyle = '#fff5db';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(cx - r * 0.04, cy + r * 0.05);
      ctx.quadraticCurveTo(
        cx - r * (0.48 + feather * 0.06),
        cy - r * (0.76 - sp),
        cx - r * (0.98 - feather * 0.05),
        cy - r * (0.32 - sp * 1.4)
      );
      ctx.quadraticCurveTo(cx - r * 0.42, cy - r * (0.12 - sp), cx - r * 0.02, cy + r * 0.14);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Ala derecha elevada
      ctx.beginPath();
      ctx.moveTo(cx + r * 0.04, cy + r * 0.05);
      ctx.quadraticCurveTo(
        cx + r * (0.42 + feather * 0.05),
        cy - r * (0.96 - sp),
        cx + r * (0.88 - feather * 0.04),
        cy - r * (0.58 - sp * 1.35)
      );
      ctx.quadraticCurveTo(cx + r * 0.38, cy - r * (0.18 - sp), cx + r * 0.04, cy + r * 0.14);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }

    // Cuerpo del pájaro, cabeza erguida con pico sosteniendo la flecha y cola larga
    ctx.fillStyle = '#f6d277';
    ctx.strokeStyle = '#fff6dc';
    ctx.beginPath();
    ctx.ellipse(cx, cy, r * 0.15, r * 0.25, -0.25, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Cabeza + pico
    ctx.beginPath();
    ctx.arc(cx - r * 0.1, cy - r * 0.24, r * 0.12, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(cx - r * 0.18, cy - r * 0.28);
    ctx.lineTo(cx - r * 0.38, cy - r * 0.32);
    ctx.lineTo(cx - r * 0.14, cy - r * 0.18);
    ctx.closePath();
    ctx.fill();

    // Cola
    ctx.beginPath();
    ctx.moveTo(cx - r * 0.05, cy + r * 0.16);
    ctx.lineTo(cx - r * 0.56, cy + r * 0.86);
    ctx.lineTo(cx - r * 0.24, cy + r * 0.82);
    ctx.lineTo(cx + r * 0.06, cy + r * 0.16);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  /** D09 · Divergente: Tres cuervos alzando el vuelo frente al sol dorado del alba */
  public static paintDivergentRavensStatic(ctx: CanvasRenderingContext2D, w: number, h: number): void {
    ctx.save();
    // Sol del alba cálido con halo nítido sin niebla difusa
    const mx = w * 0.66;
    const my = h * 0.36;
    const mr = Math.min(w, h) * 0.22;
    const moonG = ctx.createRadialGradient(mx, my, 2, mx, my, mr);
    moonG.addColorStop(0, '#fff7dc');
    moonG.addColorStop(0.55, '#e8bc68');
    moonG.addColorStop(0.92, '#a51d35');
    moonG.addColorStop(1, 'rgba(3, 3, 6, 0)');
    ctx.fillStyle = moonG;
    ctx.beginPath();
    ctx.arc(mx, my, mr, 0, Math.PI * 2);
    ctx.fill();

    // Tres cuervos esculpidos de tamaño creciente en formación ascendente
    const ravens = [
      { cx: w * 0.25, cy: h * 0.68, scale: 0.72, tilt: -0.22 },
      { cx: w * 0.44, cy: h * 0.5, scale: 0.92, tilt: -0.18 },
      { cx: w * 0.64, cy: h * 0.33, scale: 1.15, tilt: -0.14 },
    ];

    ravens.forEach((rv, idx) => {
      const s = Math.min(w, h) * 0.16 * rv.scale;
      ctx.save();
      ctx.translate(rv.cx, rv.cy);
      ctx.rotate(rv.tilt);

      // Cuerpo aerodinámico + cabeza + pico hacia el alba
      ctx.fillStyle = idx === 2 ? '#120d16' : '#1b1420';
      ctx.strokeStyle = idx === 2 ? '#ffe39e' : '#f2c894';
      ctx.lineWidth = 2.0;

      // Ala izquierda desplegada hacia arriba
      ctx.beginPath();
      ctx.moveTo(-s * 0.1, 0);
      ctx.quadraticCurveTo(-s * 0.65, -s * 0.95, -s * 1.18, -s * 0.42);
      ctx.lineTo(-s * 0.85, -s * 0.18);
      ctx.lineTo(-s * 0.65, -s * 0.08);
      ctx.lineTo(-s * 0.2, s * 0.08);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Ala derecha curvada en perspectiva
      ctx.beginPath();
      ctx.moveTo(s * 0.08, -s * 0.04);
      ctx.quadraticCurveTo(s * 0.58, -s * 0.88, s * 1.1, -s * 0.35);
      ctx.lineTo(s * 0.78, -s * 0.12);
      ctx.lineTo(s * 0.52, -s * 0.05);
      ctx.lineTo(s * 0.16, s * 0.08);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Torso, cola en abanico y pico perfilado
      ctx.beginPath();
      ctx.moveTo(s * 0.36, -s * 0.06); // pico
      ctx.lineTo(s * 0.18, -s * 0.15);
      ctx.quadraticCurveTo(0, 0, -s * 0.45, s * 0.28);
      ctx.lineTo(-s * 0.62, s * 0.42); // cola abierta
      ctx.lineTo(-s * 0.3, s * 0.38);
      ctx.quadraticCurveTo(s * 0.08, s * 0.14, s * 0.36, -s * 0.06);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      ctx.restore();
    });

    ctx.restore();
  }

  /** D11 · Death Note: Ryuk y su manzana carmesí emergiendo de las sombras */
  public static paintRyukAndApple(ctx: CanvasRenderingContext2D, w: number, h: number): void {
    const cx = w * 0.5;
    ctx.save();

    // Claroscuro nocturno localizado (sin halo plano brillante)
    const backG = ctx.createRadialGradient(cx, h * 0.34, 14, cx, h * 0.42, w * 0.38);
    backG.addColorStop(0, 'rgba(92, 74, 112, 0.28)');
    backG.addColorStop(0.55, 'rgba(110, 14, 30, 0.16)');
    backG.addColorStop(1, 'rgba(3, 3, 6, 0)');
    ctx.fillStyle = backG;
    ctx.fillRect(0, 0, w, h);

    // Alas oscuras de Shinigami recortadas con fino perfilado lunar en penumbra
    ctx.fillStyle = '#0e0c14';
    ctx.strokeStyle = 'rgba(162, 152, 184, 0.52)';
    ctx.lineWidth = 1.8;
    for (let side = -1; side <= 1; side += 2) {
      for (let f = 0; f < 4; f++) {
        ctx.beginPath();
        ctx.moveTo(cx + side * w * 0.08, h * 0.42 + f * 12);
        ctx.quadraticCurveTo(
          cx + side * w * (0.24 + f * 0.045),
          h * (0.16 + f * 0.06),
          cx + side * w * (0.41 - f * 0.03),
          h * (0.34 + f * 0.1)
        );
        ctx.quadraticCurveTo(
          cx + side * w * (0.26 + f * 0.02),
          h * (0.38 + f * 0.09),
          cx + side * w * 0.12,
          h * (0.56 + f * 0.07)
        );
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      }
    }

    // Silueta oscura de cabeza y cresta puntiaguda característica en la parte superior
    ctx.fillStyle = '#0b0a10';
    ctx.strokeStyle = 'rgba(182, 174, 198, 0.58)';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(cx - w * 0.085, h * 0.3);
    ctx.lineTo(cx - w * 0.145, h * 0.11);
    ctx.lineTo(cx - w * 0.055, h * 0.18);
    ctx.lineTo(cx - w * 0.01, h * 0.06);
    ctx.lineTo(cx + w * 0.045, h * 0.17);
    ctx.lineTo(cx + w * 0.14, h * 0.1);
    ctx.lineTo(cx + w * 0.085, h * 0.3);
    ctx.quadraticCurveTo(cx, h * 0.46, cx - w * 0.085, h * 0.3);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Ojos rasgados intensos en oro-ámbar con pupila carmesí emergiendo de la sombra
    [-1, 1].forEach((side) => {
      const ex = cx + side * w * 0.042;
      const ey = h * 0.27;
      const eyeGlow = ctx.createRadialGradient(ex, ey, 2, ex, ey, 20);
      eyeGlow.addColorStop(0, 'rgba(245, 198, 92, 0.55)');
      eyeGlow.addColorStop(0.55, 'rgba(180, 20, 42, 0.22)');
      eyeGlow.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = eyeGlow;
      ctx.beginPath();
      ctx.arc(ex, ey, 20, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#f4cb66';
      ctx.beginPath();
      ctx.ellipse(ex, ey, 10, 5.5, side * -0.18, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#9c0b1e';
      ctx.beginPath();
      ctx.arc(ex, ey, 3.2, 0, Math.PI * 2);
      ctx.fill();
    });

    // Sonrisa sutil de media luna en penumbra
    ctx.strokeStyle = 'rgba(220, 212, 224, 0.72)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(cx - w * 0.055, h * 0.35);
    ctx.quadraticCurveTo(cx, h * 0.41, cx + w * 0.055, h * 0.35);
    ctx.stroke();

    // Manzana carmesí bilobulada en primer plano iluminada por foco nocturno localizado
    const ax = cx;
    const ay = h * 0.68;
    const ar = Math.min(w, h) * 0.165;

    const appleHalo = ctx.createRadialGradient(ax, ay, ar * 0.3, ax, ay, ar * 1.9);
    appleHalo.addColorStop(0, 'rgba(180, 22, 42, 0.28)');
    appleHalo.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = appleHalo;
    ctx.beginPath();
    ctx.arc(ax, ay, ar * 1.9, 0, Math.PI * 2);
    ctx.fill();

    const ag = ctx.createRadialGradient(ax - ar * 0.32, ay - ar * 0.32, 3, ax, ay, ar * 1.15);
    ag.addColorStop(0, '#f8d8d0');
    ag.addColorStop(0.24, '#d92236');
    ag.addColorStop(0.75, '#780818');
    ag.addColorStop(1, '#220207');
    ctx.fillStyle = ag;
    ctx.beginPath();
    ctx.moveTo(ax, ay - ar * 0.78);
    ctx.bezierCurveTo(ax + ar * 0.95, ay - ar * 1.12, ax + ar * 1.22, ay + ar * 0.45, ax, ay + ar * 0.92);
    ctx.bezierCurveTo(ax - ar * 1.22, ay + ar * 0.45, ax - ar * 0.95, ay - ar * 1.12, ax, ay - ar * 0.78);
    ctx.closePath();
    ctx.fill();

    // Tallo curvado y hoja oscura de la manzana
    ctx.strokeStyle = '#c8a664';
    ctx.lineWidth = 3.2;
    ctx.beginPath();
    ctx.moveTo(ax, ay - ar * 0.74);
    ctx.quadraticCurveTo(ax + 4, ay - ar * 1.08, ax + 14, ay - ar * 1.18);
    ctx.stroke();

    ctx.fillStyle = '#3b7e48';
    ctx.beginPath();
    ctx.ellipse(ax + 20, ay - ar * 1.02, 13, 5, -0.4, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  }

  /** D14 · Tokyo Ghoul: Abrazo de Kaneki (cabello blanco) y Touka (cabello oscuro-carmesí) */
  public static paintKanekiToukaEmbrace(ctx: CanvasRenderingContext2D, w: number, h: number): void {
    const cx = w * 0.5;
    const cy = h * 0.52;
    ctx.save();

    // Aura romántica de contraluz detrás de ambos para recortar limpiamente cabello y hombros
    const aura = ctx.createRadialGradient(cx, h * 0.42, 12, cx, h * 0.5, w * 0.36);
    aura.addColorStop(0, 'rgba(255, 224, 196, 0.72)');
    aura.addColorStop(0.45, 'rgba(214, 40, 57, 0.42)');
    aura.addColorStop(1, 'rgba(3, 3, 6, 0)');
    ctx.fillStyle = aura;
    ctx.fillRect(0, 0, w, h);

    // KANEKI (Izquierda/Ligeramente más alto): abrigo oscuro cuello alto + cabello blanco en mechones
    ctx.fillStyle = '#18141f';
    ctx.strokeStyle = '#f2ede6';
    ctx.lineWidth = 2.8;
    ctx.beginPath();
    ctx.moveTo(cx - w * 0.22, h);
    ctx.lineTo(cx - w * 0.16, h * 0.48);
    ctx.quadraticCurveTo(cx - w * 0.02, h * 0.42, cx + w * 0.04, h * 0.56);
    ctx.lineTo(cx + w * 0.05, h);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Rostro de perfil cálido de Kaneki apoyado hacia Touka
    ctx.fillStyle = '#e8d8ce';
    ctx.beginPath();
    ctx.ellipse(cx - w * 0.055, h * 0.33, w * 0.058, h * 0.105, 0.18, 0, Math.PI * 2);
    ctx.fill();

    // Cabello blanco mechón a mechón muy reconocible de Kaneki
    ctx.fillStyle = '#f7f4f0';
    ctx.strokeStyle = '#b8b0aa';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(cx - w * 0.13, h * 0.35);
    ctx.lineTo(cx - w * 0.145, h * 0.21);
    ctx.lineTo(cx - w * 0.095, h * 0.16);
    ctx.lineTo(cx - w * 0.045, h * 0.135);
    ctx.lineTo(cx + w * 0.01, h * 0.19);
    ctx.lineTo(cx + w * 0.02, h * 0.29);
    ctx.lineTo(cx - w * 0.03, h * 0.28);
    ctx.lineTo(cx - w * 0.055, h * 0.34);
    ctx.lineTo(cx - w * 0.085, h * 0.28);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // TOUKA (Derecha): apoyada sobre el pecho de Kaneki con melena azul-violeta oscura e iluminación de borde
    ctx.fillStyle = '#381628';
    ctx.strokeStyle = '#ffd5dd';
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.moveTo(cx - w * 0.04, h);
    ctx.lineTo(cx - w * 0.01, h * 0.56);
    ctx.quadraticCurveTo(cx + w * 0.09, h * 0.45, cx + w * 0.2, h * 0.56);
    ctx.lineTo(cx + w * 0.23, h);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Rostro suave de Touka + cabello característico con flequillo inclinado y reflejo violeta-rojo
    ctx.fillStyle = '#f0ded6';
    ctx.beginPath();
    ctx.ellipse(cx + w * 0.055, h * 0.39, w * 0.054, h * 0.096, -0.2, 0, Math.PI * 2);
    ctx.fill();

    const hairG = ctx.createLinearGradient(cx, h * 0.22, cx + w * 0.16, h * 0.55);
    hairG.addColorStop(0, '#a66bd4');
    hairG.addColorStop(0.45, '#46265c');
    hairG.addColorStop(1, '#190f24');
    ctx.fillStyle = hairG;
    ctx.strokeStyle = '#e5cbf7';
    ctx.beginPath();
    ctx.ellipse(cx + w * 0.068, h * 0.37, w * 0.072, h * 0.125, -0.15, -0.4, Math.PI * 1.15);
    ctx.fill();
    ctx.stroke();

    // Brazo rodeando con cariño (cruzando el abrazo en primer plano)
    ctx.fillStyle = '#24182a';
    ctx.strokeStyle = '#E8E3DE';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(cx - w * 0.14, h * 0.58);
    ctx.quadraticCurveTo(cx, h * 0.68, cx + w * 0.1, h * 0.62);
    ctx.lineTo(cx + w * 0.09, h * 0.72);
    ctx.quadraticCurveTo(cx, h * 0.78, cx - w * 0.15, h * 0.69);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.restore();
  }

  /** D15 · Divergente: Skyline nocturno de Chicago y los 5 símbolos reales de facciones */
  public static paintDivergentChicagoFactions(
    ctx: CanvasRenderingContext2D,
    w: number,
    h: number
  ): void {
    const horizon = h * 0.66;
    ctx.save();

    // 5 emblemas simbólicos coronando el cielo en arco luminoso
    const emblemY = h * 0.19;
    const emblemXs = [0.16, 0.33, 0.5, 0.67, 0.84];
    emblemXs.forEach((nx, idx) => {
      const ex = w * nx;
      ctx.strokeStyle = idx === 2 ? '#f7d97e' : '#e6e1dc';
      ctx.fillStyle = idx % 2 === 0 ? 'rgba(214, 40, 57, 0.45)' : 'rgba(184, 155, 89, 0.35)';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.arc(ex, emblemY, 22, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Trazo único por facción (Osadía llama / Erudición ojo / Abnegación manos / Verdad balanza / Cordialidad árbol)
      ctx.strokeStyle = '#fff5e0';
      ctx.lineWidth = 2.2;
      if (idx === 0) {
        // Osadía (llama estilizada)
        ctx.beginPath();
        ctx.moveTo(ex, emblemY - 14);
        ctx.quadraticCurveTo(ex + 10, emblemY + 2, ex, emblemY + 12);
        ctx.quadraticCurveTo(ex - 10, emblemY + 2, ex, emblemY - 14);
        ctx.stroke();
      } else if (idx === 1) {
        // Erudición (ojo geométrico)
        ctx.beginPath();
        ctx.ellipse(ex, emblemY, 14, 7, 0, 0, Math.PI * 2);
        ctx.stroke();
        ctx.fillStyle = '#fff5e0';
        ctx.beginPath();
        ctx.arc(ex, emblemY, 4, 0, Math.PI * 2);
        ctx.fill();
      } else if (idx === 2) {
        // Abnegación (dos arcos de manos enlazadas)
        ctx.beginPath();
        ctx.arc(ex - 5, emblemY, 8, Math.PI * 0.5, Math.PI * 1.6);
        ctx.arc(ex + 5, emblemY, 8, -Math.PI * 0.5, Math.PI * 0.6);
        ctx.stroke();
      } else if (idx === 3) {
        // Verdad (balanza horizontal)
        ctx.beginPath();
        ctx.moveTo(ex - 12, emblemY - 4);
        ctx.lineTo(ex + 12, emblemY - 4);
        ctx.moveTo(ex, emblemY - 10);
        ctx.lineTo(ex, emblemY + 11);
        ctx.stroke();
      } else {
        // Cordialidad (árbol simbólico)
        ctx.beginPath();
        ctx.arc(ex, emblemY - 4, 8, 0, Math.PI * 2);
        ctx.moveTo(ex, emblemY + 4);
        ctx.lineTo(ex, emblemY + 13);
        ctx.stroke();
      }
    });

    // Skyline detallado de Chicago (incluyendo silueta inspirada en Willis/Hancock con antenas)
    const buildings = [
      { x: 0.08, tw: 0.07, th: 0.25 },
      { x: 0.17, tw: 0.09, th: 0.34 },
      { x: 0.28, tw: 0.1, th: 0.42 }, // Hancock cónica
      { x: 0.42, tw: 0.11, th: 0.48, twinSpire: true }, // Willis con antenas gemelas
      { x: 0.56, tw: 0.09, th: 0.37 },
      { x: 0.68, tw: 0.1, th: 0.31 },
      { x: 0.8, tw: 0.08, th: 0.35 },
      { x: 0.9, tw: 0.07, th: 0.22 },
    ];

    buildings.forEach((b, i) => {
      const bx = b.x * w;
      const bw = b.tw * w;
      const bh = b.th * h;
      ctx.fillStyle = i % 2 === 0 ? '#1b1724' : '#28141e';
      ctx.strokeStyle = i === 3 ? '#f7d97e' : '#e6e1dc';
      ctx.lineWidth = 2;
      ctx.fillRect(bx - bw * 0.5, horizon - bh, bw, bh);
      ctx.strokeRect(bx - bw * 0.5, horizon - bh, bw, bh);

      if (b.twinSpire) {
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.moveTo(bx - 10, horizon - bh);
        ctx.lineTo(bx - 10, horizon - bh - 34);
        ctx.moveTo(bx + 10, horizon - bh);
        ctx.lineTo(bx + 10, horizon - bh - 34);
        ctx.stroke();
      }

      ctx.fillStyle = i % 2 === 0 ? '#f5d47e' : '#d62839';
      for (let ry = 10; ry < bh - 8; ry += 12) {
        ctx.fillRect(bx - bw * 0.32, horizon - bh + ry, bw * 0.64, 3);
      }
    });

    ctx.restore();
  }

  /** D16 · Chainsaw Man: Denji (rubio desordenado) abrazando a Pochita bajo luz cálida */
  public static paintDenjiAndPochita(ctx: CanvasRenderingContext2D, w: number, h: number): void {
    const cx = w * 0.46;
    ctx.save();

    // Resplandor cálido detrás de ambos
    const glow = ctx.createRadialGradient(cx + 12, h * 0.5, 16, cx, h * 0.5, w * 0.38);
    glow.addColorStop(0, 'rgba(255, 200, 110, 0.65)');
    glow.addColorStop(0.55, 'rgba(240, 100, 40, 0.25)');
    glow.addColorStop(1, 'rgba(3, 3, 6, 0)');
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, w, h);

    // Chaqueta oscura y camisa clara de Denji
    ctx.fillStyle = '#1c1824';
    ctx.strokeStyle = '#e8e3de';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(cx - w * 0.22, h);
    ctx.lineTo(cx - w * 0.16, h * 0.48);
    ctx.lineTo(cx + w * 0.14, h * 0.5);
    ctx.lineTo(cx + w * 0.18, h);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Camisa blanca en V bajo cuello
    ctx.fillStyle = '#ede7dc';
    ctx.beginPath();
    ctx.moveTo(cx - w * 0.05, h * 0.48);
    ctx.lineTo(cx + w * 0.04, h * 0.48);
    ctx.lineTo(cx, h * 0.66);
    ctx.closePath();
    ctx.fill();

    // Rostro cálido y sonrisa tranquila de Denji
    ctx.fillStyle = '#f2dfd2';
    ctx.beginPath();
    ctx.ellipse(cx - w * 0.01, h * 0.32, w * 0.062, h * 0.11, 0.08, 0, Math.PI * 2);
    ctx.fill();

    // Cabello rubio dorado despeinado con picos limpios
    const blondeG = ctx.createLinearGradient(cx - 50, h * 0.12, cx + 50, h * 0.35);
    blondeG.addColorStop(0, '#fff0ad');
    blondeG.addColorStop(0.6, '#e6b84c');
    blondeG.addColorStop(1, '#9c6e1c');
    ctx.fillStyle = blondeG;
    ctx.strokeStyle = '#fff5cf';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(cx - w * 0.09, h * 0.34);
    ctx.lineTo(cx - w * 0.11, h * 0.18);
    ctx.lineTo(cx - w * 0.05, h * 0.12);
    ctx.lineTo(cx, h * 0.16);
    ctx.lineTo(cx + w * 0.06, h * 0.11);
    ctx.lineTo(cx + w * 0.09, h * 0.21);
    ctx.lineTo(cx + w * 0.06, h * 0.33);
    ctx.lineTo(cx + w * 0.02, h * 0.27);
    ctx.lineTo(cx - w * 0.03, h * 0.32);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Pochita naranja brillante sostenido en brazos en primer plano derecha
    const px = cx + w * 0.1;
    const py = h * 0.64;
    ctx.fillStyle = '#f56a2c';
    ctx.strokeStyle = '#fff0d6';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.ellipse(px, py, w * 0.09, h * 0.135, -0.1, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Asa superior y sierra plateada de Pochita
    ctx.strokeStyle = '#e8e3de';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(px - 4, py - h * 0.12, w * 0.04, Math.PI, Math.PI * 2);
    ctx.stroke();

    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.roundRect(px + w * 0.06, py - h * 0.035, w * 0.085, h * 0.055, 6);
    ctx.fill();

    // Ojito redondo tierno de Pochita
    ctx.fillStyle = '#18141c';
    ctx.beginPath();
    ctx.arc(px + w * 0.035, py - h * 0.03, 7, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(px + w * 0.038, py - h * 0.036, 2.8, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  }

  /** D18 · Death Note: Light (carmesí/oro izquierda) y L (pálido/azul-marfil derecha) frente a frente */
  public static paintLightVsL(ctx: CanvasRenderingContext2D, w: number, h: number): void {
    ctx.save();

    // Iluminación localizada en claroscuro (carmesí cálido izquierda vs zafiro lunar derecha)
    const leftBg = ctx.createRadialGradient(w * 0.28, h * 0.44, 12, w * 0.28, h * 0.48, w * 0.3);
    leftBg.addColorStop(0, 'rgba(175, 28, 46, 0.34)');
    leftBg.addColorStop(0.65, 'rgba(95, 16, 28, 0.12)');
    leftBg.addColorStop(1, 'rgba(3, 3, 6, 0)');
    ctx.fillStyle = leftBg;
    ctx.fillRect(0, 0, w * 0.52, h);

    const rightBg = ctx.createRadialGradient(w * 0.72, h * 0.44, 12, w * 0.72, h * 0.48, w * 0.3);
    rightBg.addColorStop(0, 'rgba(128, 164, 212, 0.32)');
    rightBg.addColorStop(0.65, 'rgba(56, 82, 122, 0.12)');
    rightBg.addColorStop(1, 'rgba(3, 3, 6, 0)');
    ctx.fillStyle = rightBg;
    ctx.fillRect(w * 0.48, 0, w * 0.52, h);

    // Tablero gótico en perspectiva al pie de la escena
    const boardTop = h * 0.72;
    const rows = 4;
    const cols = 8;
    for (let r = 0; r < rows; r++) {
      const t0 = r / rows;
      const t1 = (r + 1) / rows;
      const y0 = boardTop + t0 * (h - boardTop);
      const y1 = boardTop + t1 * (h - boardTop);
      const halfW0 = w * (0.34 + t0 * 0.16);
      const halfW1 = w * (0.34 + t1 * 0.16);
      for (let c = 0; c < cols; c++) {
        const isLightSq = (r + c) % 2 === 0;
        const x0L = w * 0.5 - halfW0 + (c / cols) * halfW0 * 2;
        const x0R = w * 0.5 - halfW0 + ((c + 1) / cols) * halfW0 * 2;
        const x1L = w * 0.5 - halfW1 + (c / cols) * halfW1 * 2;
        const x1R = w * 0.5 - halfW1 + ((c + 1) / cols) * halfW1 * 2;
        ctx.fillStyle = isLightSq ? 'rgba(175, 165, 180, 0.24)' : 'rgba(18, 15, 24, 0.65)';
        ctx.beginPath();
        ctx.moveTo(x0L, y0);
        ctx.lineTo(x0R, y0);
        ctx.lineTo(x1R, y1);
        ctx.lineTo(x1L, y1);
        ctx.closePath();
        ctx.fill();
      }
    }

    // Helper para esculpir un Rey de ajedrez gótico reconocible con volumen
    const drawKing = (
      kx: number,
      baseY: number,
      scale: number,
      bodyGradColors: [string, string, string],
      rimColor: string
    ) => {
      const g = ctx.createLinearGradient(kx - 42 * scale, baseY - 190 * scale, kx + 42 * scale, baseY);
      g.addColorStop(0, bodyGradColors[0]);
      g.addColorStop(0.5, bodyGradColors[1]);
      g.addColorStop(1, bodyGradColors[2]);
      ctx.fillStyle = g;
      ctx.strokeStyle = rimColor;
      ctx.lineWidth = 2.2;

      // Pedestal + fuste torneado + corona abocinada
      ctx.beginPath();
      ctx.moveTo(kx - 44 * scale, baseY);
      ctx.lineTo(kx + 44 * scale, baseY);
      ctx.lineTo(kx + 38 * scale, baseY - 18 * scale);
      ctx.quadraticCurveTo(kx + 22 * scale, baseY - 36 * scale, kx + 18 * scale, baseY - 88 * scale);
      ctx.lineTo(kx + 28 * scale, baseY - 98 * scale);
      ctx.lineTo(kx + 18 * scale, baseY - 108 * scale);
      ctx.lineTo(kx + 32 * scale, baseY - 150 * scale);
      ctx.quadraticCurveTo(kx, baseY - 166 * scale, kx - 32 * scale, baseY - 150 * scale);
      ctx.lineTo(kx - 18 * scale, baseY - 108 * scale);
      ctx.lineTo(kx - 28 * scale, baseY - 98 * scale);
      ctx.lineTo(kx - 18 * scale, baseY - 88 * scale);
      ctx.quadraticCurveTo(kx - 22 * scale, baseY - 36 * scale, kx - 38 * scale, baseY - 18 * scale);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Cruz superior del Rey
      ctx.fillStyle = rimColor;
      ctx.fillRect(kx - 4.5 * scale, baseY - 194 * scale, 9 * scale, 34 * scale);
      ctx.fillRect(kx - 15 * scale, baseY - 184 * scale, 30 * scale, 8 * scale);
    };

    // Rey Carmesí-Obsidiana (Light / Kira — Izquierda)
    drawKing(w * 0.29, h * 0.84, 1.05, ['#f0a878', '#b81d32', '#26060d'], '#f0c57e');

    // Rey Plata-Zafiro (L — Derecha)
    drawKing(w * 0.71, h * 0.84, 1.05, ['#eaf2fc', '#7896c4', '#162033'], '#d6e5fa');

    // Monograma gótico "L" discreto y reconocible en el cuadrante superior derecho
    ctx.font = `700 ${Math.round(h * 0.24)}px "Cinzel", Georgia, serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = 'rgba(205, 224, 248, 0.72)';
    ctx.fillText('L', w * 0.71, h * 0.2);

    // Silueta sutil de manzana carmesí suspendida sobre el Rey de la izquierda
    const mx = w * 0.29;
    const my = h * 0.19;
    const mr = h * 0.068;
    const mg = ctx.createRadialGradient(mx - mr * 0.3, my - mr * 0.3, 2, mx, my, mr * 1.15);
    mg.addColorStop(0, '#f6cfc6');
    mg.addColorStop(0.35, '#c91d30');
    mg.addColorStop(1, '#3b040c');
    ctx.fillStyle = mg;
    ctx.beginPath();
    ctx.arc(mx, my, mr, 0, Math.PI * 2);
    ctx.fill();

    // Línea divisoria central ultra fina de tensión
    ctx.strokeStyle = 'rgba(220, 210, 200, 0.16)';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(w * 0.5, h * 0.1);
    ctx.lineTo(w * 0.5, h * 0.72);
    ctx.stroke();

    ctx.restore();
  }

  /** D19 · Los Juegos del Hambre: Perla nacarada luminosa y diente de león */
  public static paintPearlAndDandelionStatic(
    ctx: CanvasRenderingContext2D,
    w: number,
    h: number
  ): void {
    ctx.save();
    // Tallo y esfera de diente de león en el tercio izquierdo
    const dx = w * 0.31;
    const dy = h * 0.44;
    const dr = Math.min(w, h) * 0.2;

    ctx.strokeStyle = '#e5be64';
    ctx.lineWidth = 4.5;
    ctx.beginPath();
    ctx.moveTo(w * 0.2, h);
    ctx.quadraticCurveTo(w * 0.24, h * 0.72, dx, dy);
    ctx.stroke();

    const dg = ctx.createRadialGradient(dx, dy, 4, dx, dy, dr * 1.15);
    dg.addColorStop(0, '#ffffff');
    dg.addColorStop(0.55, '#f0ce78');
    dg.addColorStop(1, 'rgba(3,3,6,0)');
    ctx.fillStyle = dg;
    ctx.beginPath();
    ctx.arc(dx, dy, dr * 1.15, 0, Math.PI * 2);
    ctx.fill();

    // Radios del diente de león
    ctx.strokeStyle = 'rgba(255, 245, 220, 0.75)';
    ctx.lineWidth = 1.6;
    for (let a = 0; a < 16; a++) {
      const ang = (a / 16) * Math.PI * 2;
      ctx.beginPath();
      ctx.moveTo(dx, dy);
      ctx.lineTo(dx + Math.cos(ang) * dr, dy + Math.sin(ang) * dr);
      ctx.stroke();
    }

    // Perla iridiscente gigante en tercio derecho-centro acunada en brillo
    const px = w * 0.68;
    const py = h * 0.56;
    const pr = Math.min(w, h) * 0.22;
    const pg = ctx.createRadialGradient(px - pr * 0.3, py - pr * 0.3, 4, px, py, pr);
    pg.addColorStop(0, '#ffffff');
    pg.addColorStop(0.38, '#f5efe6');
    pg.addColorStop(0.75, '#d5b477');
    pg.addColorStop(1, '#5c2030');
    ctx.fillStyle = pg;
    ctx.strokeStyle = '#fff3dc';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(px, py, pr, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }

  /** D21 · Divergente: Tris y Cuatro acercándose frente a un atardecer cálido */
  public static paintTrisAndFourSunset(ctx: CanvasRenderingContext2D, w: number, h: number): void {
    const cx = w * 0.5;
    const horizon = h * 0.66;
    ctx.save();

    // Sol cálido gigante al atardecer
    const sunG = ctx.createRadialGradient(cx, horizon - 24, 12, cx, horizon - 24, w * 0.36);
    sunG.addColorStop(0, '#fff7dc');
    sunG.addColorStop(0.45, '#f0a64d');
    sunG.addColorStop(0.78, '#b81d38');
    sunG.addColorStop(1, 'rgba(3, 3, 6, 0)');
    ctx.fillStyle = sunG;
    ctx.beginPath();
    ctx.arc(cx, horizon - 24, w * 0.36, 0, Math.PI * 2);
    ctx.fill();

    // Agua horizontal abajo
    ctx.fillStyle = '#120d16';
    ctx.fillRect(0, horizon, w, h - horizon);

    // Siluetas proporcionadas con iluminación de borde dorada (Cuatro a la izquierda, Tris a la derecha)
    ctx.fillStyle = '#140f18';
    ctx.strokeStyle = '#ffe6aa';
    ctx.lineWidth = 2.6;

    // Cuatro (hombros anchos, estatura mayor)
    ctx.beginPath();
    ctx.arc(cx - w * 0.085, horizon - h * 0.32, w * 0.036, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(cx - w * 0.16, horizon + 12);
    ctx.lineTo(cx - w * 0.135, horizon - h * 0.25);
    ctx.lineTo(cx - w * 0.035, horizon - h * 0.25);
    ctx.lineTo(cx - w * 0.015, horizon + 12);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Tris (cabello dorado iluminado, ligeramente inclinada hacia él)
    ctx.fillStyle = '#18101a';
    ctx.beginPath();
    ctx.arc(cx + w * 0.065, horizon - h * 0.27, w * 0.033, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(cx + w * 0.005, horizon + 12);
    ctx.lineTo(cx + w * 0.025, horizon - h * 0.21);
    ctx.lineTo(cx + w * 0.105, horizon - h * 0.21);
    ctx.lineTo(cx + w * 0.125, horizon + 12);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.restore();
  }

  /** D22 · Chainsaw Man: Denji y Reze bajo la lluvia nocturna junto a farola */
  public static paintDenjiAndRezeRain(ctx: CanvasRenderingContext2D, w: number, h: number): void {
    ctx.save();
    // Farola cálida iluminando la lluvia entre ambos
    const lx = w * 0.5;
    const ly = h * 0.18;
    const lampG = ctx.createRadialGradient(lx, ly, 4, lx, h * 0.45, w * 0.38);
    lampG.addColorStop(0, 'rgba(255, 224, 150, 0.75)');
    lampG.addColorStop(0.45, 'rgba(214, 40, 57, 0.25)');
    lampG.addColorStop(1, 'rgba(3, 3, 6, 0)');
    ctx.fillStyle = lampG;
    ctx.fillRect(0, 0, w, h);

    // Poste de farola
    ctx.strokeStyle = '#f5d47e';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(lx, h * 0.9);
    ctx.lineTo(lx, ly);
    ctx.stroke();

    // DENJI (izquierda, cabello rubio despeinado)
    ctx.fillStyle = '#1b1724';
    ctx.strokeStyle = '#f2deb0';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(w * 0.2, h);
    ctx.lineTo(w * 0.22, h * 0.56);
    ctx.quadraticCurveTo(w * 0.315, h * 0.46, w * 0.4, h * 0.56);
    ctx.lineTo(w * 0.42, h);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#f2dfd2';
    ctx.beginPath();
    ctx.ellipse(w * 0.315, h * 0.38, w * 0.044, h * 0.085, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ebbf52';
    ctx.beginPath();
    ctx.arc(w * 0.31, h * 0.33, w * 0.052, Math.PI * 0.85, Math.PI * 2.15);
    ctx.fill();

    // REZE (derecha, moño recogido + flequillo + gargantilla con anilla)
    ctx.fillStyle = '#2d1424';
    ctx.strokeStyle = '#ffd9e2';
    ctx.beginPath();
    ctx.moveTo(w * 0.58, h);
    ctx.lineTo(w * 0.6, h * 0.56);
    ctx.quadraticCurveTo(w * 0.685, h * 0.46, w * 0.77, h * 0.56);
    ctx.lineTo(w * 0.79, h);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#f5e4dc';
    ctx.beginPath();
    ctx.ellipse(w * 0.685, h * 0.4, w * 0.04, h * 0.08, 0, 0, Math.PI * 2);
    ctx.fill();

    // Cabello recogido en moño posterior y flequillo icónico de Reze
    ctx.fillStyle = '#381e40';
    ctx.strokeStyle = '#e5bdf0';
    ctx.beginPath();
    ctx.arc(w * 0.69, h * 0.35, w * 0.048, Math.PI * 0.75, Math.PI * 2.25);
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(w * 0.745, h * 0.38, w * 0.022, 0, Math.PI * 2); // moño
    ctx.fill();
    ctx.stroke();

    ctx.restore();
  }
}
