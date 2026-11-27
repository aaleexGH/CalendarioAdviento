import { clamp, smoothstep } from '../core/mathUtils';
import { Botanical3DSource } from './Botanical3DSource';

/**
 * Pintores modulares de alta legibilidad y alto rendimiento para las 7 temáticas
 * del Calendario de Adviento de Fase IV (Death Note, Chainsaw Man, Divergente,
 * Los Juegos del Hambre, BMW, MotoGP y Tokyo Ghoul).
 *
 * Diseñados con alto contraste sobre fondo negro abisal #030306 y partículas acotadas
 * para que la reconstrucción GPU WebGL2 Colored ASCII resulte cristalina a 45-60 FPS.
 */
export class FranchisePainters {
  /** D03 · Death Note: Manzana carmesí volumétrica 3D con pluma cayendo */
  public static paintDeathNoteApple(
    ctx: CanvasRenderingContext2D,
    w: number,
    h: number,
    time: number,
    particleScale: number
  ): void {
    const cx = w * 0.5;
    const cy = h * 0.54;
    const r = Math.min(w, h) * 0.27;
    const reveal = smoothstep(0.0, 0.9, time);

    ctx.save();
    ctx.globalAlpha = 0.25 + 0.75 * reveal;

    // Halo gótico carmesí detrás de la manzana
    const bgGlow = ctx.createRadialGradient(cx, cy, r * 0.15, cx, cy, r * 1.9);
    bgGlow.addColorStop(0, 'rgba(214, 40, 57, 0.5)');
    bgGlow.addColorStop(0.55, 'rgba(72, 16, 29, 0.25)');
    bgGlow.addColorStop(1, 'rgba(3, 3, 6, 0)');
    ctx.fillStyle = bgGlow;
    ctx.fillRect(0, 0, w, h);

    // Cuerpo de la manzana con silueta bilobulada característica
    const shiftX = Math.sin(time * 1.2) * 8;
    const grad = ctx.createRadialGradient(cx - r * 0.34 + shiftX, cy - r * 0.3, 6, cx, cy, r * 1.3);
    grad.addColorStop(0, '#fff0e6');
    grad.addColorStop(0.22, '#f03a4c');
    grad.addColorStop(0.65, '#9b081b');
    grad.addColorStop(1, '#260309');

    ctx.fillStyle = grad;
    ctx.strokeStyle = '#E6E1DC';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(cx, cy - r * 0.62);
    ctx.bezierCurveTo(cx + r * 0.65, cy - r * 1.15, cx + r * 1.22, cy - r * 0.25, cx + r * 0.84, cy + r * 0.65);
    ctx.bezierCurveTo(cx + r * 0.55, cy + r * 1.12, cx + r * 0.14, cy + r * 0.96, cx, cy + r * 0.85);
    ctx.bezierCurveTo(cx - r * 0.14, cy + r * 0.96, cx - r * 0.55, cy + r * 1.12, cx - r * 0.84, cy + r * 0.65);
    ctx.bezierCurveTo(cx - r * 1.22, cy - r * 0.25, cx - r * 0.65, cy - r * 1.15, cx, cy - r * 0.62);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Brillo especular nítido superior
    ctx.fillStyle = 'rgba(255, 245, 240, 0.72)';
    ctx.beginPath();
    ctx.ellipse(cx - r * 0.38, cy - r * 0.3, r * 0.14, r * 0.28, -0.35, 0, Math.PI * 2);
    ctx.fill();

    // Tallo dorado y hoja estilizada
    ctx.strokeStyle = '#d5b477';
    ctx.lineWidth = 5;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(cx, cy - r * 0.58);
    ctx.quadraticCurveTo(cx + r * 0.08, cy - r * 0.96, cx + r * 0.24, cy - r * 1.08);
    ctx.stroke();

    // Pluma negra con perfil marfil cayendo junto a la manzana
    const featherY = ((time * 28) % (h * 0.75)) + h * 0.1;
    const featherX = w * 0.78 + Math.sin(time * 2.1) * 18;
    ctx.save();
    ctx.translate(featherX, featherY);
    ctx.rotate(Math.sin(time * 1.7) * 0.4 + 0.5);
    ctx.fillStyle = '#E6E1DC';
    ctx.beginPath();
    ctx.ellipse(0, 0, 18, 4.5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // Motas doradas discretas
    const dots = Math.round(12 * particleScale);
    for (let i = 0; i < dots; i++) {
      const px = w * (0.2 + ((i * 0.17) % 0.6));
      const py = (h * 0.9 - ((time * 18 + i * 27) % (h * 0.8)));
      ctx.fillStyle = i % 2 === 0 ? '#B89B59' : '#D62839';
      ctx.fillRect(px, py, 2.2, 2.2);
    }

    ctx.restore();
  }

  /** D06 · Chainsaw Man: Latido de arranque (anilla dorada + corazón estilizado pulsante) */
  public static paintChainsawHeartbeat(
    ctx: CanvasRenderingContext2D,
    w: number,
    h: number,
    time: number,
    particleScale: number
  ): void {
    const cx = w * 0.5;
    const cy = h * 0.55;
    const beat = Math.pow(Math.abs(Math.sin(time * 2.6)), 3);
    const scale = 1 + beat * 0.12;
    const s = Math.min(w, h) * 0.22 * scale;

    ctx.save();
    // Ondas concéntricas de pulso
    for (let ring = 0; ring < 3; ring++) {
      const p = (time * 0.75 + ring * 0.33) % 1;
      const rad = s * (1.0 + p * 1.4);
      ctx.strokeStyle = `rgba(214, 40, 57, ${(1 - p) * 0.65})`;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(cx, cy + s * 0.2, rad, 0, Math.PI * 2);
      ctx.stroke();
    }

    // Corazón geométrico en gradiente carmesí vivo
    const hGrad = ctx.createRadialGradient(cx, cy, 4, cx, cy + s * 0.2, s * 1.35);
    hGrad.addColorStop(0, '#ff8090');
    hGrad.addColorStop(0.45, '#D62839');
    hGrad.addColorStop(1, '#550612');
    ctx.fillStyle = hGrad;
    ctx.strokeStyle = '#E6E1DC';
    ctx.lineWidth = 3.2;

    ctx.beginPath();
    ctx.moveTo(cx, cy + s * 1.05);
    ctx.bezierCurveTo(cx - s * 1.45, cy + s * 0.25, cx - s * 1.1, cy - s * 0.75, cx, cy - s * 0.18);
    ctx.bezierCurveTo(cx + s * 1.1, cy - s * 0.75, cx + s * 1.45, cy + s * 0.25, cx, cy + s * 1.05);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Cordón y anilla dorada de arranque emergiendo hacia arriba
    const pull = beat * 8;
    ctx.strokeStyle = '#f5d47e';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(cx, cy - s * 0.12);
    ctx.lineTo(cx, cy - s * 0.85 - pull);
    ctx.stroke();

    ctx.lineWidth = 6.5;
    ctx.beginPath();
    ctx.arc(cx, cy - s * 1.12 - pull, s * 0.28, 0, Math.PI * 2);
    ctx.stroke();

    // Chispas eléctricas limpias alrededor
    const sparks = Math.round(14 * particleScale);
    for (let i = 0; i < sparks; i++) {
      const a = (i / sparks) * Math.PI * 2 + time * 1.1;
      const dist = s * (1.25 + 0.35 * Math.sin(time * 3 + i));
      const px = cx + Math.cos(a) * dist;
      const py = cy + s * 0.1 + Math.sin(a) * dist * 0.85;
      ctx.fillStyle = i % 2 === 0 ? '#f5d47e' : '#ff5568';
      ctx.fillRect(px - 2, py - 2, 4, 4);
    }

    ctx.restore();
  }

  /** D08 · Divergente: Cinco arcos arquitectónicos convergiendo en una elección dorada */
  public static paintDivergentFivePaths(
    ctx: CanvasRenderingContext2D,
    w: number,
    h: number,
    time: number,
    particleScale: number
  ): void {
    const cx = w * 0.5;
    const baseY = h * 0.88;
    const beamH = h * 0.76 * smoothstep(0.0, 1.0, time);

    ctx.save();
    // Haz central dorado ascendente (la elección propia)
    const beam = ctx.createLinearGradient(cx, baseY, cx, baseY - beamH);
    beam.addColorStop(0, '#fff4d4');
    beam.addColorStop(0.45, '#f0c465');
    beam.addColorStop(1, 'rgba(214, 40, 57, 0.1)');
    ctx.fillStyle = beam;
    ctx.beginPath();
    ctx.moveTo(cx - 26, baseY);
    ctx.lineTo(cx - 7, baseY - beamH);
    ctx.lineTo(cx + 7, baseY - beamH);
    ctx.lineTo(cx + 26, baseY);
    ctx.closePath();
    ctx.fill();

    // Cinco senderos/arcos estilizados convergiendo en el centro
    for (let i = -2; i <= 2; i++) {
      const xStart = cx + i * (w * 0.16);
      const col = i === 0 ? '#f5d47e' : Math.abs(i) === 1 ? '#D62839' : '#E6E1DC';
      ctx.strokeStyle = col;
      ctx.lineWidth = i === 0 ? 5 : 3.2;
      ctx.beginPath();
      ctx.moveTo(xStart, baseY);
      ctx.quadraticCurveTo(xStart * 0.55 + cx * 0.45, h * 0.48, cx, h * 0.22);
      ctx.stroke();

      // Nodo circular simbólico por facción en la base
      ctx.fillStyle = '#110E14';
      ctx.strokeStyle = col;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(xStart, baseY - 12, 13, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }

    // Partículas ascendentes por el eje dorado
    const count = Math.round(16 * particleScale);
    for (let i = 0; i < count; i++) {
      const p = (time * 0.42 + i / count) % 1;
      const py = baseY - p * beamH;
      const px = cx + Math.sin(time * 2.5 + i) * (10 + p * 14);
      ctx.fillStyle = i % 2 === 0 ? '#ffffff' : '#f5d47e';
      ctx.fillRect(px - 2, py - 2, 3.8, 3.8);
    }

    ctx.restore();
  }

  /** D09 · Death Note: Cuaderno gótico abierto y pluma estilográfica dorada */
  public static paintDeathNoteBook(
    ctx: CanvasRenderingContext2D,
    w: number,
    h: number,
    time: number,
    particleScale: number
  ): void {
    const cx = w * 0.5;
    const cy = h * 0.54;
    const bw = w * 0.62;
    const bh = h * 0.5;
    const sway = Math.sin(time * 1.4) * 4;

    ctx.save();
    // Cubierta negra con ribete granate-dorado
    ctx.fillStyle = '#24141b';
    ctx.strokeStyle = '#B89B59';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.roundRect(cx - bw * 0.54, cy - bh * 0.54, bw * 1.08, bh * 1.08, 10);
    ctx.fill();
    ctx.stroke();

    // Páginas abiertas marfil cálido en perspectiva
    ctx.fillStyle = '#e8dfd2';
    ctx.strokeStyle = '#8B0015';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(cx, cy - bh * 0.45);
    ctx.quadraticCurveTo(cx - bw * 0.25, cy - bh * 0.52 + sway, cx - bw * 0.48, cy - bh * 0.42);
    ctx.lineTo(cx - bw * 0.48, cy + bh * 0.44);
    ctx.quadraticCurveTo(cx - bw * 0.25, cy + bh * 0.38, cx, cy + bh * 0.46);
    ctx.quadraticCurveTo(cx + bw * 0.25, cy + bh * 0.38, cx + bw * 0.48, cy + bh * 0.44);
    ctx.lineTo(cx + bw * 0.48, cy - bh * 0.42);
    ctx.quadraticCurveTo(cx + bw * 0.25, cy - bh * 0.52 - sway, cx, cy - bh * 0.45);
    ctx.fill();
    ctx.stroke();

    // Lomo central y líneas caligráficas en página izquierda
    ctx.strokeStyle = '#48101D';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(cx, cy - bh * 0.45);
    ctx.lineTo(cx, cy + bh * 0.46);
    ctx.stroke();

    ctx.strokeStyle = 'rgba(139, 0, 21, 0.55)';
    ctx.lineWidth = 2;
    for (let r = -3; r <= 3; r++) {
      const ly = cy + r * (bh * 0.1);
      ctx.beginPath();
      ctx.moveTo(cx - bw * 0.4, ly);
      ctx.lineTo(cx - bw * 0.08, ly);
      ctx.stroke();
    }

    // Pluma estilográfica dorada inclinada trazando luz
    const penX = cx + bw * 0.18 + Math.sin(time * 2.2) * 8;
    const penY = cy - bh * 0.08 + Math.cos(time * 2.2) * 4;
    ctx.strokeStyle = '#f5d47e';
    ctx.lineWidth = 6;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(penX, penY);
    ctx.lineTo(penX + bw * 0.26, penY - bh * 0.55);
    ctx.stroke();

    ctx.fillStyle = '#D62839';
    ctx.beginPath();
    ctx.arc(penX, penY, 4.5, 0, Math.PI * 2);
    ctx.fill();

    // Destellos de tinta dorada
    const sparks = Math.round(10 * particleScale);
    for (let i = 0; i < sparks; i++) {
      const px = cx - bw * 0.35 + ((i * bw * 0.08 + time * 14) % (bw * 0.7));
      const py = cy - bh * 0.48 - ((time * 20 + i * 19) % 50);
      ctx.fillStyle = '#f5d47e';
      ctx.fillRect(px, py, 2.5, 2.5);
    }

    ctx.restore();
  }

  /** D12 · BMW: Curvas de montaña nocturnas con zaga deportiva y constelación */
  public static paintBmwMountainNight(
    ctx: CanvasRenderingContext2D,
    w: number,
    h: number,
    time: number
  ): void {
    const horizonY = h * 0.36;
    const cx = w * 0.5 + Math.sin(time * 0.7) * 14;

    ctx.save();
    // Constelación limpia de 8 estrellas unidas arriba
    const stars = [0.19, 0.28, 0.37, 0.46, 0.54, 0.63, 0.72, 0.81];
    ctx.strokeStyle = 'rgba(184, 155, 89, 0.55)';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    stars.forEach((sx, idx) => {
      const sy = h * (idx % 2 === 0 ? 0.14 : 0.1);
      if (idx === 0) ctx.moveTo(sx * w, sy);
      else ctx.lineTo(sx * w, sy);
    });
    ctx.stroke();

    stars.forEach((sx, idx) => {
      const sy = h * (idx % 2 === 0 ? 0.14 : 0.1);
      const pulse = 0.55 + 0.45 * Math.sin(time * 2.4 + idx);
      ctx.fillStyle = `rgba(245, 225, 165, ${pulse})`;
      ctx.beginPath();
      ctx.arc(sx * w, sy, 3.2, 0, Math.PI * 2);
      ctx.fill();
    });

    // Carretera fugando hacia el horizonte
    const rGrad = ctx.createLinearGradient(cx, horizonY, cx, h);
    rGrad.addColorStop(0, '#48101D');
    rGrad.addColorStop(0.55, '#261420');
    rGrad.addColorStop(1, '#110E14');
    ctx.fillStyle = rGrad;
    ctx.beginPath();
    ctx.moveTo(cx - 20, horizonY);
    ctx.lineTo(cx + 20, horizonY);
    ctx.lineTo(w * 0.94, h);
    ctx.lineTo(w * 0.06, h);
    ctx.closePath();
    ctx.fill();

    // Líneas discontinuas animadas en la calzada
    ctx.fillStyle = '#d5b477';
    for (let i = 0; i < 6; i++) {
      const p = ((i / 6) + (time * 0.55) % 1) % 1;
      const py = horizonY + Math.pow(p, 2.0) * (h - horizonY);
      const lw = 3 + p * 8;
      const lh = 4 + p * 18;
      ctx.fillRect(cx - lw * 0.5, py, lw, lh);
    }

    // Silueta trasera estilizada BMW con ópticas L en carmesí brillante
    const carY = h * 0.72;
    const carW = w * 0.34;
    ctx.fillStyle = '#1c1824';
    ctx.strokeStyle = '#E6E1DC';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(cx - carW * 0.45, carY - 26);
    ctx.lineTo(cx - carW * 0.28, carY - 56);
    ctx.lineTo(cx + carW * 0.28, carY - 56);
    ctx.lineTo(cx + carW * 0.45, carY - 26);
    ctx.lineTo(cx + carW * 0.52, carY + 18);
    ctx.lineTo(cx - carW * 0.52, carY + 18);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Ópticas traseras rojas estilo L
    ctx.strokeStyle = '#ff283c';
    ctx.lineWidth = 6;
    [-1, 1].forEach((dir) => {
      ctx.beginPath();
      ctx.moveTo(cx + dir * carW * 0.44, carY - 14);
      ctx.lineTo(cx + dir * carW * 0.44, carY + 2);
      ctx.lineTo(cx + dir * carW * 0.2, carY + 2);
      ctx.stroke();
    });

    ctx.restore();
  }

  /** D14 · Chainsaw Man: Azotea urbana bajo gran luna carmesí */
  public static paintChainsawMoonRooftop(
    ctx: CanvasRenderingContext2D,
    w: number,
    h: number,
    time: number,
    particleScale: number
  ): void {
    const mx = w * 0.5;
    const my = h * 0.38;
    const mr = Math.min(w, h) * 0.28;
    const pulse = 0.85 + 0.15 * Math.sin(time * 1.6);

    ctx.save();
    // Luna carmesí gigante luminosa
    const moonGrad = ctx.createRadialGradient(mx, my, mr * 0.2, mx, my, mr * 1.45);
    moonGrad.addColorStop(0, '#ff8e96');
    moonGrad.addColorStop(0.55, '#D62839');
    moonGrad.addColorStop(0.78, `rgba(139, 0, 21, ${0.8 * pulse})`);
    moonGrad.addColorStop(1, 'rgba(3, 3, 6, 0)');
    ctx.fillStyle = moonGrad;
    ctx.beginPath();
    ctx.arc(mx, my, mr * 1.45, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = '#f5d47e';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(mx, my, mr * 0.96, 0, Math.PI * 2);
    ctx.stroke();

    // Barandilla y borde de azotea
    const roofY = h * 0.74;
    ctx.fillStyle = '#0c090e';
    ctx.fillRect(0, roofY, w, h - roofY);

    ctx.strokeStyle = '#E6E1DC';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(w * 0.06, roofY - 22);
    ctx.lineTo(w * 0.94, roofY - 22);
    ctx.moveTo(w * 0.06, roofY);
    ctx.lineTo(w * 0.94, roofY);
    ctx.stroke();
    for (let p = 0.1; p <= 0.9; p += 0.16) {
      ctx.beginPath();
      ctx.moveTo(w * p, roofY - 22);
      ctx.lineTo(w * p, roofY);
      ctx.stroke();
    }

    // Pareja sentada junta contemplando la luna
    ctx.fillStyle = '#120d16';
    ctx.strokeStyle = '#E6E1DC';
    ctx.lineWidth = 2.8;
    [mx - 22, mx + 22].forEach((px, idx) => {
      ctx.beginPath();
      ctx.arc(px, roofY - 56 - (idx === 0 ? 4 : 0), 13, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      ctx.beginPath();
      ctx.roundRect(px - 14, roofY - 40, 28, 42, 8);
      ctx.fill();
      ctx.stroke();
    });

    // Chispas doradas elevándose por la ciudad
    const sparks = Math.round(16 * particleScale);
    for (let i = 0; i < sparks; i++) {
      const px = w * (0.1 + ((i * 0.19) % 0.8)) + Math.sin(time + i) * 8;
      const py = h - ((time * 28 + i * 24) % (h * 0.85));
      ctx.fillStyle = i % 3 === 0 ? '#f5d47e' : '#ff5568';
      ctx.fillRect(px, py, 2.8, 2.8);
    }

    ctx.restore();
  }

  /** D15 · Death Note: Reloj gótico de medianoche con engranajes rotando y péndulo */
  public static paintMidnightClock(
    ctx: CanvasRenderingContext2D,
    w: number,
    h: number,
    time: number
  ): void {
    const cx = w * 0.5;
    const cy = h * 0.44;
    const r = Math.min(w, h) * 0.3;

    ctx.save();
    // Péndulo inferior oscilando
    const pAngle = Math.sin(time * 2.0) * 0.25;
    const bobX = cx + Math.sin(pAngle) * (r * 1.35);
    const bobY = cy + Math.cos(pAngle) * (r * 1.35);
    ctx.strokeStyle = '#d5b477';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.lineTo(bobX, bobY);
    ctx.stroke();
    ctx.fillStyle = '#f5d47e';
    ctx.beginPath();
    ctx.arc(bobX, bobY, 12, 0, Math.PI * 2);
    ctx.fill();

    // Esfera del reloj
    const faceGrad = ctx.createRadialGradient(cx, cy, 4, cx, cy, r);
    faceGrad.addColorStop(0, '#2a121b');
    faceGrad.addColorStop(0.75, '#120d16');
    faceGrad.addColorStop(1, '#48101D');
    ctx.fillStyle = faceGrad;
    ctx.strokeStyle = '#f5d47e';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Engranajes internos girando en sentidos opuestos
    const drawGear = (gx: number, gy: number, gr: number, angle: number, color: string) => {
      ctx.save();
      ctx.translate(gx, gy);
      ctx.rotate(angle);
      ctx.strokeStyle = color;
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.arc(0, 0, gr * 0.68, 0, Math.PI * 2);
      ctx.stroke();
      for (let t = 0; t < 8; t++) {
        const a = (t / 8) * Math.PI * 2;
        ctx.beginPath();
        ctx.moveTo(Math.cos(a) * gr * 0.65, Math.sin(a) * gr * 0.65);
        ctx.lineTo(Math.cos(a) * gr, Math.sin(a) * gr);
        ctx.stroke();
      }
      ctx.restore();
    };
    drawGear(cx - r * 0.3, cy - r * 0.15, r * 0.34, time * 0.8, '#B89B59');
    drawGear(cx + r * 0.28, cy + r * 0.2, r * 0.28, -time * 1.1, '#D62839');

    // Marcas de las 12 horas
    ctx.strokeStyle = '#E6E1DC';
    ctx.lineWidth = 3;
    for (let hIdx = 0; hIdx < 12; hIdx++) {
      const a = (hIdx / 12) * Math.PI * 2;
      ctx.beginPath();
      ctx.moveTo(cx + Math.cos(a) * r * 0.78, cy + Math.sin(a) * r * 0.78);
      ctx.lineTo(cx + Math.cos(a) * r * 0.92, cy + Math.sin(a) * r * 0.92);
      ctx.stroke();
    }

    // Agujas acercándose a las 12:00
    const minAngle = -Math.PI * 0.5 - 0.12 + Math.sin(time * 0.8) * 0.08;
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 4.5;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.lineTo(cx + Math.cos(minAngle) * r * 0.72, cy + Math.sin(minAngle) * r * 0.72);
    ctx.stroke();

    ctx.strokeStyle = '#D62839';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.lineTo(cx, cy - r * 0.52);
    ctx.stroke();

    ctx.restore();
  }

  /** D17 · Divergente: Horizonte de acero y puente iluminado reflejado sobre agua */
  public static paintDivergentSkyline(
    ctx: CanvasRenderingContext2D,
    w: number,
    h: number,
    time: number
  ): void {
    const horizonY = h * 0.62;
    ctx.save();

    // Silueta de rascacielos geométricos
    const towers = [
      { x: 0.1, tw: 0.09, th: 0.32 },
      { x: 0.2, tw: 0.11, th: 0.44 },
      { x: 0.34, tw: 0.08, th: 0.36 },
      { x: 0.47, tw: 0.12, th: 0.5 },
      { x: 0.62, tw: 0.09, th: 0.39 },
      { x: 0.75, tw: 0.12, th: 0.43 },
      { x: 0.88, tw: 0.08, th: 0.28 },
    ];

    towers.forEach((t, idx) => {
      const tx = t.x * w;
      const tw = t.tw * w;
      const th = t.th * h;
      ctx.fillStyle = idx % 2 === 0 ? '#181422' : '#26131c';
      ctx.strokeStyle = idx === 3 ? '#f5d47e' : '#E6E1DC';
      ctx.lineWidth = 2;
      ctx.fillRect(tx - tw * 0.5, horizonY - th, tw, th);
      ctx.strokeRect(tx - tw * 0.5, horizonY - th, tw, th);

      // Luces verticales en torres
      ctx.fillStyle = idx % 2 === 0 ? '#B89B59' : '#D62839';
      for (let r = 12; r < th - 10; r += 16) {
        ctx.fillRect(tx - tw * 0.25, horizonY - th + r, tw * 0.5, 4);
      }
    });

    // Cables del puente en perspectiva iluminando el frente
    ctx.strokeStyle = '#f5d47e';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(w * 0.05, horizonY - h * 0.08);
    ctx.quadraticCurveTo(w * 0.5, horizonY + h * 0.04, w * 0.95, horizonY - h * 0.08);
    ctx.stroke();

    // Reflejo animado sobre el agua oscura
    for (let y = horizonY + 8; y < h; y += 7) {
      const p = (y - horizonY) / (h - horizonY);
      const ww = w * (0.28 + Math.sin(time * 2.1 + y * 0.18) * 0.08 + p * 0.25);
      ctx.fillStyle = y % 14 === 0 ? '#f5d47e' : '#D62839';
      ctx.fillRect(w * 0.5 - ww * 0.5, y, ww, 3.2);
    }

    ctx.restore();
  }

  /** D19 · MotoGP: Dos cascos enfrentados bajo pórtico de parrilla nocturna */
  public static paintMotogpGridHelmets(
    ctx: CanvasRenderingContext2D,
    w: number,
    h: number,
    time: number
  ): void {
    ctx.save();

    // Pórtico superior de parrilla de salida con 5 focos
    ctx.fillStyle = '#19131d';
    ctx.strokeStyle = '#B89B59';
    ctx.lineWidth = 3;
    ctx.fillRect(w * 0.26, h * 0.08, w * 0.48, h * 0.18);
    ctx.strokeRect(w * 0.26, h * 0.08, w * 0.48, h * 0.18);

    const lightPulse = 0.65 + 0.35 * Math.sin(time * 3);
    [0.36, 0.5, 0.64].forEach((lx) => {
      const glow = ctx.createRadialGradient(w * lx, h * 0.17, 2, w * lx, h * 0.17, 24);
      glow.addColorStop(0, `rgba(255, 220, 120, ${lightPulse})`);
      glow.addColorStop(0.5, 'rgba(214, 40, 57, 0.75)');
      glow.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(w * lx, h * 0.17, 24, 0, Math.PI * 2);
      ctx.fill();
    });

    // Muro/podio del pitlane y dos cascos con viseras iridiscentes
    const ledgeY = h * 0.82;
    ctx.fillStyle = '#3d101c';
    ctx.fillRect(w * 0.08, ledgeY, w * 0.84, h - ledgeY);

    const drawHelmet = (hx: number, dir: 1 | -1, sweepOffset: number) => {
      const r = h * 0.24;
      const hy = ledgeY - r * 0.82;
      const grad = ctx.createRadialGradient(hx - dir * r * 0.25, hy - r * 0.35, 8, hx, hy, r * 1.15);
      grad.addColorStop(0, '#E6E1DC');
      grad.addColorStop(0.45, '#D62839');
      grad.addColorStop(1, '#3b0915');
      ctx.fillStyle = grad;
      ctx.strokeStyle = '#E6E1DC';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.arc(hx, hy, r, Math.PI * 0.85, Math.PI * 2.15);
      ctx.lineTo(hx + dir * r * 1.06, ledgeY);
      ctx.lineTo(hx - dir * r * 0.94, ledgeY);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      const sweep = (Math.sin(time * 1.8 + sweepOffset) * 0.5 + 0.5) * r;
      const vGrad = ctx.createLinearGradient(hx, hy - r * 0.3, hx + dir * r, hy + r * 0.3);
      vGrad.addColorStop(0, '#0a0a0f');
      vGrad.addColorStop(clamp(sweep / r, 0.1, 0.9), '#f5d47e');
      vGrad.addColorStop(1, '#120d16');
      ctx.fillStyle = vGrad;
      ctx.beginPath();
      ctx.moveTo(hx + dir * r * 0.15, hy - r * 0.3);
      ctx.lineTo(hx + dir * r * 1.03, hy - r * 0.12);
      ctx.lineTo(hx + dir * r * 0.96, hy + r * 0.35);
      ctx.lineTo(hx + dir * r * 0.1, hy + r * 0.2);
      ctx.closePath();
      ctx.fill();
    };

    drawHelmet(w * 0.32, 1, 0);
    drawHelmet(w * 0.68, -1, 1.5);
    ctx.restore();
  }

  /** D21 · Death Note: Rey carmesí y Reina marfil sobre tablero en perspectiva */
  public static paintDeathNoteChess(
    ctx: CanvasRenderingContext2D,
    w: number,
    h: number,
    time: number
  ): void {
    const cx = w * 0.5;
    const topY = h * 0.58;
    const botY = h * 0.92;

    ctx.save();
    // Foco cenital animado sobre el tablero
    const spotX = cx + Math.sin(time * 1.2) * 32;
    const cone = ctx.createRadialGradient(spotX, h * 0.2, 12, cx, h * 0.65, w * 0.48);
    cone.addColorStop(0, 'rgba(245, 212, 126, 0.45)');
    cone.addColorStop(0.55, 'rgba(214, 40, 57, 0.2)');
    cone.addColorStop(1, 'rgba(3, 3, 6, 0)');
    ctx.fillStyle = cone;
    ctx.fillRect(0, 0, w, h);

    // Tablero en perspectiva
    ctx.fillStyle = '#18121c';
    ctx.strokeStyle = '#B89B59';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(w * 0.24, topY);
    ctx.lineTo(w * 0.76, topY);
    ctx.lineTo(w * 0.92, botY);
    ctx.lineTo(w * 0.08, botY);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Casillas iluminadas alternas
    for (let r = 0; r < 4; r++) {
      const p0 = r / 4;
      const p1 = (r + 1) / 4;
      const y0 = topY + p0 * (botY - topY);
      const y1 = topY + p1 * (botY - topY);
      const hw0 = w * (0.26 + p0 * 0.16);
      const hw1 = w * (0.26 + p1 * 0.16);
      for (let c = 0; c < 6; c++) {
        if ((r + c) % 2 !== 0) continue;
        const c0 = -1 + (c / 6) * 2;
        const c1 = -1 + ((c + 1) / 6) * 2;
        ctx.fillStyle = 'rgba(230, 225, 220, 0.25)';
        ctx.beginPath();
        ctx.moveTo(cx + c0 * hw0, y0);
        ctx.lineTo(cx + c1 * hw0, y0);
        ctx.lineTo(cx + c1 * hw1, y1);
        ctx.lineTo(cx + c0 * hw1, y1);
        ctx.closePath();
        ctx.fill();
      }
    }

    // Dibujar dos piezas nobles frente a frente (Rey Carmesí + Reina Marfil)
    const drawPiece = (px: number, py: number, isKing: boolean) => {
      const s = Math.min(w, h) * 0.26;
      ctx.fillStyle = isKing ? '#9b081b' : '#E6E1DC';
      ctx.strokeStyle = isKing ? '#f5d47e' : '#D62839';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(px - s * 0.34, py);
      ctx.lineTo(px + s * 0.34, py);
      ctx.quadraticCurveTo(px + s * 0.16, py - s * 0.55, px + s * 0.18, py - s * 0.92);
      ctx.lineTo(px - s * 0.18, py - s * 0.92);
      ctx.quadraticCurveTo(px - s * 0.16, py - s * 0.55, px - s * 0.34, py);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Cabeza / Corona
      ctx.beginPath();
      ctx.arc(px, py - s * 1.05, s * 0.18, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    };

    drawPiece(w * 0.37, h * 0.72, true);
    drawPiece(w * 0.63, h * 0.72, false);
    ctx.restore();
  }

  /** D22 · Chainsaw Man: Silueta nocturna minimalista con hélice energética ascendente */
  public static paintChainsawVortex(
    ctx: CanvasRenderingContext2D,
    w: number,
    h: number,
    time: number,
    particleScale: number
  ): void {
    const cx = w * 0.5;
    const cy = h * 0.56;
    const s = Math.min(w, h) * 0.26;

    ctx.save();
    // Halo rojo central
    const glow = ctx.createRadialGradient(cx, cy, 4, cx, cy, s * 1.7);
    glow.addColorStop(0, 'rgba(214, 40, 57, 0.55)');
    glow.addColorStop(0.6, 'rgba(139, 0, 21, 0.22)');
    glow.addColorStop(1, 'rgba(3, 3, 6, 0)');
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, w, h);

    // Silueta serena centrada
    ctx.fillStyle = '#18131d';
    ctx.strokeStyle = '#E6E1DC';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(cx, cy - s * 0.62, s * 0.24, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(cx - s * 0.32, cy + s * 0.95);
    ctx.lineTo(cx - s * 0.26, cy - s * 0.32);
    ctx.lineTo(cx + s * 0.26, cy - s * 0.32);
    ctx.lineTo(cx + s * 0.32, cy + s * 0.95);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Hélice ascendente de chispas doradas y cintas carmesí
    const steps = Math.round(28 * particleScale);
    for (let i = 0; i < steps; i++) {
      const p = i / Math.max(1, steps);
      const angle = p * Math.PI * 6 - time * 2.6;
      const rad = s * (0.45 + (1 - p) * 0.72);
      const px = cx + Math.cos(angle) * rad;
      const py = cy + s * 0.85 - p * s * 1.95;
      const alpha = 0.4 + 0.6 * Math.sin(p * Math.PI);
      ctx.fillStyle = i % 3 === 0 ? `rgba(245, 212, 126, ${alpha})` : `rgba(235, 65, 78, ${alpha})`;
      ctx.beginPath();
      ctx.arc(px, py, i % 3 === 0 ? 3.5 : 2.6, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.restore();
  }

  /** D23 · Divergente: Tres aves en vuelo elevándose hacia la luna dorada */
  public static paintDivergentBirds(
    ctx: CanvasRenderingContext2D,
    w: number,
    h: number,
    time: number,
    particleScale: number
  ): void {
    ctx.save();

    // Gran luna dorada en tercio superior derecho
    const mx = w * 0.64;
    const my = h * 0.32;
    const mr = Math.min(w, h) * 0.22;
    const mg = ctx.createRadialGradient(mx, my, 4, mx, my, mr * 1.35);
    mg.addColorStop(0, '#fff7e0');
    mg.addColorStop(0.55, '#f5d47e');
    mg.addColorStop(0.85, 'rgba(184, 155, 89, 0.35)');
    mg.addColorStop(1, 'rgba(3, 3, 6, 0)');
    ctx.fillStyle = mg;
    ctx.beginPath();
    ctx.arc(mx, my, mr * 1.35, 0, Math.PI * 2);
    ctx.fill();

    // Aguja / torre geométrica en tercio inferior izquierdo
    ctx.fillStyle = '#18141f';
    ctx.strokeStyle = '#E6E1DC';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(w * 0.16, h);
    ctx.lineTo(w * 0.25, h * 0.48);
    ctx.lineTo(w * 0.32, h * 0.62);
    ctx.lineTo(w * 0.38, h);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Tres aves estilizadas batiendo alas rumbo a la luna
    const birds = [
      { bx: 0.36, by: 0.48, s: 1.0, ph: 0 },
      { bx: 0.48, by: 0.36, s: 0.85, ph: 1.1 },
      { bx: 0.56, by: 0.56, s: 0.72, ph: 2.2 },
    ];
    birds.forEach((b) => {
      const flap = Math.sin(time * 4.5 + b.ph) * 14 * b.s;
      const x = b.bx * w;
      const y = b.by * h + Math.sin(time * 1.6 + b.ph) * 6;
      const span = 34 * b.s;

      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 4.2 * b.s;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(x - span, y - flap);
      ctx.quadraticCurveTo(x - span * 0.45, y - span * 0.45 - flap * 0.3, x, y);
      ctx.quadraticCurveTo(x + span * 0.45, y - span * 0.45 - flap * 0.3, x + span, y - flap);
      ctx.stroke();
    });

    // Estela de pétalos y motas doradas
    const count = Math.round(14 * particleScale);
    for (let i = 0; i < count; i++) {
      const p = (time * 0.25 + i / count) % 1;
      const px = w * (0.2 + p * 0.65);
      const py = h * (0.8 - p * 0.55) + Math.sin(p * 6 + i) * 14;
      ctx.fillStyle = i % 2 === 0 ? '#D62839' : '#f5d47e';
      ctx.fillRect(px, py, 3.2, 2.2);
    }

    ctx.restore();
  }

  /** Helper: Llamas y brasas ligeras para Día 5 y Día 18 */
  public static overlayFlames(
    ctx: CanvasRenderingContext2D,
    w: number,
    h: number,
    time: number,
    particleScale: number,
    intensity = 1.0
  ): void {
    ctx.save();
    ctx.globalCompositeOperation = 'screen';
    const flameCount = 11;
    for (let i = -5; i <= 5; i++) {
      const fx = w * 0.5 + i * (w * 0.072);
      const sway = Math.sin(time * 3.8 + i * 1.1) * 14;
      const flameH = h * (0.26 + (Math.abs(i) % 3) * 0.07) * intensity;
      const g = ctx.createLinearGradient(fx, h, fx, h - flameH);
      g.addColorStop(0, 'rgba(255, 200, 95, 0.72)');
      g.addColorStop(0.5, 'rgba(214, 40, 57, 0.42)');
      g.addColorStop(1, 'rgba(139, 0, 21, 0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.moveTo(fx - 24, h);
      ctx.quadraticCurveTo(fx + sway, h - flameH * 0.55, fx - sway * 0.55, h - flameH);
      ctx.quadraticCurveTo(fx + 24, h - flameH * 0.45, fx + 24, h);
      ctx.closePath();
      ctx.fill();
    }

    const sparks = Math.round((flameCount + 12) * particleScale);
    for (let i = 0; i < sparks; i++) {
      const progress = (time * 0.35 + i * 0.13) % 1;
      const px = w * (0.15 + 0.7 * (Math.sin(i * 17.3) * 0.5 + 0.5)) + Math.sin(time * 2.5 + i) * 10;
      const py = h * (0.98 - progress * 0.84);
      ctx.fillStyle = i % 2 === 0 ? 'rgba(248, 210, 120, 0.85)' : 'rgba(235, 65, 78, 0.85)';
      ctx.fillRect(px, py, 2.6, 2.6);
    }
    ctx.restore();
  }

  /** Día 24 · Síntesis final panorámica optimizada (Pareja + Eclipse Dorado + Lycoris 3D + Llamas) */
  public static paintGrandSynthesis24(
    ctx: CanvasRenderingContext2D,
    w: number,
    h: number,
    time: number,
    particleScale: number,
    drawSourceArtwork: (ctx: CanvasRenderingContext2D, w: number, h: number, time: number) => boolean
  ): void {
    // 1. Ilustración base de pareja bajo la lluvia en plano central
    ctx.save();
    ctx.globalAlpha = 0.82;
    drawSourceArtwork(ctx, w, h, time);
    ctx.restore();

    // 2. Eclipse dorado-carmesí coronando la escena sin tapar la pareja
    const ex = w * 0.5;
    const ey = h * 0.38;
    const er = Math.min(w, h) * 0.34;
    ctx.save();
    ctx.globalCompositeOperation = 'screen';
    const halo = ctx.createRadialGradient(ex, ey, er * 0.65, ex, ey, er * 1.45);
    halo.addColorStop(0, 'rgba(245, 212, 126, 0.32)');
    halo.addColorStop(0.55, 'rgba(214, 40, 57, 0.25)');
    halo.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = halo;
    ctx.fillRect(0, 0, w, h);

    ctx.strokeStyle = 'rgba(245, 212, 126, 0.72)';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.arc(ex, ey, er * 0.92, Math.PI * 0.95, Math.PI * 2.05);
    ctx.stroke();

    // 3. Floración 3D de la Lycoris radiata superpuesta luminosamente
    ctx.globalAlpha = 0.88;
    Botanical3DSource.paintDemoLycoris3D(ctx, w, h, time, particleScale * 0.85);
    ctx.restore();

    // 4. Brasas doradas sutiles en la base
    this.overlayFlames(ctx, w, h, time, particleScale * 0.75, 0.42);
  }
}
