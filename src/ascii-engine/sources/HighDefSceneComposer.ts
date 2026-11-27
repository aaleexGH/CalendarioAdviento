import { smoothstep } from '../core/mathUtils';
import { getOrBakeStaticLayer } from '../hybrid/AsciiBakeCache';
import { SceneKey } from '../hybrid/SceneArtProfiles';
import { AnimePortraitArtist } from './AnimePortraitArtist';
import { Botanical3DSource } from './Botanical3DSource';
import { getInternalSourceImage, SourceArtKey } from './InternalArtLoader';
import {
  renderBmw3DModel,
  renderDeathNoteApple3D,
  renderHelmet3DModel,
  renderMotogpBikes3D,
  renderPochita3DModel,
} from './ThreeSceneRenderer';

export type ComposerSceneKey = SceneKey;

export interface StaticAnimatedLayers {
  staticCanvas: HTMLCanvasElement;
  staticSignature: string;
  animCanvas: HTMLCanvasElement;
  camera: { x: number; y: number; zoom: number };
  hasExternalReady: boolean;
  bakeMs: number;
  bufferKB: number;
}

const FINALE_ACT_SECONDS = 4.0;
const FINALE_ACTS = 7;

/**
 * Compositor de Escenas Híbrido HD (Fase VI).
 * Separa claramente:
 * 1) Capa base estática cacheada (`AsciiBakeCache`) mediante modelos 3D Three.js,
 *    retratos multicapa en alto contraste y fuentes ilustradas realzadas.
 * 2) Capa animada ligera en semiresolución (lluvia, chispas, faros, vapor, plumas, brasas)
 *    + respiración sutil de cámara por GPU (`renderHybrid`) o render completo (`render`).
 */
export class HighDefSceneComposer {
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private animCanvas: HTMLCanvasElement;
  private animCtx: CanvasRenderingContext2D;

  constructor(width = 640, height = 360) {
    this.canvas = document.createElement('canvas');
    this.canvas.width = width;
    this.canvas.height = height;
    const ctx = this.canvas.getContext('2d', { alpha: false });
    if (!ctx) throw new Error('No se pudo inicializar el compositor HD');
    this.ctx = ctx;

    this.animCanvas = document.createElement('canvas');
    this.animCanvas.width = Math.max(160, Math.round(width * 0.5));
    this.animCanvas.height = Math.max(90, Math.round(height * 0.5));
    const aCtx = this.animCanvas.getContext('2d', { alpha: true });
    if (!aCtx) throw new Error('No se pudo inicializar la capa animada');
    this.animCtx = aCtx;
  }

  public setSize(width: number, height: number): void {
    const w = Math.max(240, Math.round(width));
    const h = Math.max(135, Math.round(height));
    if (this.canvas.width !== w || this.canvas.height !== h) {
      this.canvas.width = w;
      this.canvas.height = h;
    }
    const aw = Math.max(160, Math.round(w * 0.5));
    const ah = Math.max(90, Math.round(h * 0.5));
    if (this.animCanvas.width !== aw || this.animCanvas.height !== ah) {
      this.animCanvas.width = aw;
      this.animCanvas.height = ah;
    }
  }

  public getCanvas(): HTMLCanvasElement {
    return this.canvas;
  }

  private getExternalReadyFlag(sceneKey: ComposerSceneKey, finaleAct = 0): boolean {
    if (sceneKey === 'demo-characters' || sceneKey === 1) {
      return Boolean(getInternalSourceImage('rainCouple'));
    }
    if (sceneKey === 'demo-bmw' || sceneKey === 4) {
      return Boolean(getInternalSourceImage('bmw'));
    }
    if (sceneKey === 7) return Boolean(getInternalSourceImage('anteiku'));
    if (sceneKey === 12) return Boolean(getInternalSourceImage('arena'));
    if (sceneKey === 13) return Boolean(getInternalSourceImage('motogp'));
    if (sceneKey === 24 && finaleAct === 5) {
      return Boolean(getInternalSourceImage('rainCouple'));
    }
    if (sceneKey === 24 && finaleAct === 0) {
      return Boolean(getInternalSourceImage('bmw'));
    }
    return false;
  }

  /**
   * Genera la pareja Capa Estática cacheada + Capa Animada ligera para Modo Híbrido.
   */
  public getStaticAndAnimatedLayers(
    sceneKey: ComposerSceneKey,
    time: number,
    cursor?: { x: number; y: number; active: boolean },
    particleScale = 1.0
  ): StaticAnimatedLayers {
    const w = this.canvas.width;
    const h = this.canvas.height;
    const day = Number(sceneKey);
    const finaleAct = day === 24 ? Math.floor(Math.max(0, time) / FINALE_ACT_SECONDS) % FINALE_ACTS : 0;
    const hasExternalReady = this.getExternalReadyFlag(sceneKey, finaleAct);

    const staticSignature =
      day === 24
        ? `v6|24|act=${finaleAct}|${w}x${h}|ext=${hasExternalReady ? 1 : 0}`
        : `v6|${String(sceneKey)}|${w}x${h}|ext=${hasExternalReady ? 1 : 0}`;

    const baked = getOrBakeStaticLayer(staticSignature, w, h, hasExternalReady, (sCtx, sw, sh) => {
      sCtx.fillStyle = '#030306';
      sCtx.fillRect(0, 0, sw, sh);
      this.paintStaticBase(sCtx, sw, sh, sceneKey, finaleAct);
    });

    const aCtx = this.animCtx;
    const aw = this.animCanvas.width;
    const ah = this.animCanvas.height;
    aCtx.clearRect(0, 0, aw, ah);
    this.paintAnimatedEffects(aCtx, aw, ah, sceneKey, time, particleScale, finaleAct, cursor);

    const breatheSpeed = sceneKey === 'demo-bouquet' || day === 23 ? 0.55 : 0.42;
    const zoom = 1.0 + Math.sin(time * breatheSpeed) * 0.012;
    const camX = Math.sin(time * 0.35) * 0.004;
    const camY = Math.cos(time * 0.42) * 0.003;

    return {
      staticCanvas: baked.canvas,
      staticSignature: baked.signature,
      animCanvas: this.animCanvas,
      camera: { x: camX, y: camY, zoom },
      hasExternalReady: baked.hasExternalReady,
      bakeMs: baked.bakeMs,
      bufferKB: baked.bufferKB,
    };
  }

  /**
   * Render completo fotograma a fotograma para Modo Dinámico y precalculado.
   * Las escenas botánicas 3D y vehículos/modelos 3D cobran movimiento continuo en cámara/luz.
   */
  public render(
    sceneKey: ComposerSceneKey,
    time: number,
    cursor?: { x: number; y: number; active: boolean },
    particleScale = 1.0
  ): HTMLCanvasElement {
    const ctx = this.ctx;
    const w = this.canvas.width;
    const h = this.canvas.height;
    const day = Number(sceneKey);

    ctx.save();
    ctx.fillStyle = '#030306';
    ctx.fillRect(0, 0, w, h);

    if (sceneKey === 'demo-bouquet' || day === 23) {
      Botanical3DSource.paintDemoBouquet3D(ctx, w, h, time, particleScale, day === 23);
      if (cursor?.active) {
        this.overlayCursorLantern(ctx, w, h, cursor);
      }
      ctx.restore();
      return this.canvas;
    }

    if (sceneKey === 'demo-lycoris' || day === 2) {
      Botanical3DSource.paintDemoLycoris3D(ctx, w, h, time, particleScale);
      if (cursor?.active) {
        this.overlayCursorLantern(ctx, w, h, cursor);
      }
      ctx.restore();
      return this.canvas;
    }

    if (day === 10 || day === 17) {
      const variant = day === 10 ? 'm3_e46' : 'm5';
      renderBmw3DModel(ctx, w, h, variant, time, 1.08);
      this.paintAnimatedEffects(ctx, w, h, sceneKey, time, particleScale, 0, cursor);
      ctx.restore();
      return this.canvas;
    }

    if (day === 3 || day === 6 || day === 8 || day === 20) {
      if (day === 3) renderDeathNoteApple3D(ctx, w, h, time);
      else if (day === 6) renderHelmet3DModel(ctx, w, h, time);
      else if (day === 8) renderPochita3DModel(ctx, w, h, time);
      else renderMotogpBikes3D(ctx, w, h, 2, time);
      this.paintAnimatedEffects(ctx, w, h, sceneKey, time, particleScale, 0, cursor);
      ctx.restore();
      return this.canvas;
    }

    // Resto de escenas: reutiliza la capa estática cacheada + efectos vivos con respiración 2.5D
    const layers = this.getStaticAndAnimatedLayers(sceneKey, time, cursor, particleScale);
    const { zoom, x, y } = layers.camera;
    ctx.save();
    ctx.translate(w * 0.5 + x * w, h * 0.5 + y * h);
    ctx.scale(zoom, zoom);
    ctx.drawImage(layers.staticCanvas, -w * 0.5, -h * 0.5, w, h);
    ctx.restore();

    ctx.drawImage(layers.animCanvas, 0, 0, w, h);
    ctx.restore();
    return this.canvas;
  }

  private paintStaticBase(
    ctx: CanvasRenderingContext2D,
    w: number,
    h: number,
    sceneKey: ComposerSceneKey,
    finaleAct: number
  ): void {
    const day = Number(sceneKey);

    if (sceneKey === 'demo-bouquet' || day === 23) {
      Botanical3DSource.paintDemoBouquet3D(ctx, w, h, 0.85, 0.35, day === 23);
      return;
    }

    if (sceneKey === 'demo-lycoris' || day === 2) {
      Botanical3DSource.paintDemoLycoris3D(ctx, w, h, 0.9, 0.35);
      return;
    }

    if (sceneKey === 'demo-characters' || day === 1) {
      if (!this.tryPaintEnhanced(ctx, w, h, 'rainCouple', 'cover', 1.0, 0.27)) {
        AnimePortraitArtist.paintKanekiToukaEmbrace(ctx, w, h);
      }
      return;
    }

    if (sceneKey === 'demo-bmw' || day === 4) {
      if (!this.tryPaintEnhanced(ctx, w, h, 'bmw', 'cover', 1.06, 0.56)) {
        renderBmw3DModel(ctx, w, h, 'm4', 0.4, 1.08);
        return;
      }
      // Recorte oval oscuro que apaga letreros urbanos competitivos y aísla el BMW M4 sobre negro
      ctx.save();
      ctx.translate(w * 0.49, h * 0.56);
      ctx.scale(1.38, 0.86);
      const isolate = ctx.createRadialGradient(0, 0, h * 0.28, 0, 0, h * 0.66);
      isolate.addColorStop(0, 'rgba(2, 2, 5, 0)');
      isolate.addColorStop(0.58, 'rgba(2, 2, 5, 0.35)');
      isolate.addColorStop(1, 'rgba(2, 2, 5, 0.94)');
      ctx.fillStyle = isolate;
      ctx.fillRect(-w, -h, w * 2, h * 2);
      ctx.restore();

      // Realce fino de rasgos icónicos BMW M4 (doble Ángel Eyes + riñones verticales + llanta)
      ctx.save();
      ctx.lineCap = 'round';
      ctx.strokeStyle = 'rgba(255, 250, 240, 0.9)';
      ctx.lineWidth = 2.0;
      // Faro derecho (doble U Angel Eyes frente al observador)
      ctx.beginPath();
      ctx.moveTo(w * 0.415, h * 0.56);
      ctx.lineTo(w * 0.45, h * 0.58);
      ctx.lineTo(w * 0.485, h * 0.565);
      ctx.moveTo(w * 0.465, h * 0.545);
      ctx.lineTo(w * 0.52, h * 0.552);
      ctx.stroke();
      // Faro izquierdo exterior
      ctx.beginPath();
      ctx.moveTo(w * 0.195, h * 0.54);
      ctx.lineTo(w * 0.225, h * 0.565);
      ctx.stroke();

      // Parrilla vertical doble riñón BMW M4 con lamas nítidas
      ctx.strokeStyle = 'rgba(224, 52, 68, 0.85)';
      ctx.lineWidth = 1.6;
      ctx.strokeRect(w * 0.245, h * 0.55, w * 0.052, h * 0.145);
      ctx.strokeRect(w * 0.308, h * 0.55, w * 0.054, h * 0.145);
      ctx.strokeStyle = 'rgba(232, 227, 222, 0.45)';
      ctx.lineWidth = 1.1;
      for (let r = 1; r <= 3; r++) {
        const ly = h * (0.55 + r * 0.036);
        ctx.beginPath();
        ctx.moveTo(w * 0.25, ly);
        ctx.lineTo(w * 0.292, ly);
        ctx.moveTo(w * 0.312, ly);
        ctx.lineTo(w * 0.358, ly);
        ctx.stroke();
      }
      ctx.restore();
      return;
    }

    switch (day) {
      case 3:
        renderDeathNoteApple3D(ctx, w, h, 0.45);
        break;
      case 5:
        AnimePortraitArtist.paintMockingjayHero(ctx, w, h);
        break;
      case 6:
        renderHelmet3DModel(ctx, w, h, 0.35);
        break;
      case 7:
        if (!this.tryPaintEnhanced(ctx, w, h, 'anteiku', 'cover', 1.04, 0.76)) {
          AnimePortraitArtist.paintKanekiToukaEmbrace(ctx, w, h);
        }
        break;
      case 8:
        renderPochita3DModel(ctx, w, h, 0.35);
        break;
      case 9:
        AnimePortraitArtist.paintDivergentRavensStatic(ctx, w, h);
        break;
      case 10:
        renderBmw3DModel(ctx, w, h, 'm3_e46', 0.45, 1.1);
        break;
      case 11:
        AnimePortraitArtist.paintRyukAndApple(ctx, w, h);
        break;
      case 12:
        if (!this.tryPaintEnhanced(ctx, w, h, 'arena', 'contain', 1.02)) {
          AnimePortraitArtist.paintMockingjayHero(ctx, w, h);
        }
        break;
      case 13:
        if (!this.tryPaintEnhanced(ctx, w, h, 'motogp', 'cover', 1.04)) {
          renderMotogpBikes3D(ctx, w, h, 1, 0.3);
        }
        break;
      case 14:
        AnimePortraitArtist.paintKanekiToukaEmbrace(ctx, w, h);
        break;
      case 15:
        AnimePortraitArtist.paintDivergentChicagoFactions(ctx, w, h);
        break;
      case 16:
        AnimePortraitArtist.paintDenjiAndPochita(ctx, w, h);
        break;
      case 17:
        renderBmw3DModel(ctx, w, h, 'm5', 0.4, 1.1);
        break;
      case 18:
        AnimePortraitArtist.paintLightVsL(ctx, w, h);
        break;
      case 19:
        AnimePortraitArtist.paintPearlAndDandelionStatic(ctx, w, h);
        break;
      case 20:
        renderMotogpBikes3D(ctx, w, h, 2, 0.35);
        break;
      case 21:
        AnimePortraitArtist.paintTrisAndFourSunset(ctx, w, h);
        break;
      case 22:
        AnimePortraitArtist.paintDenjiAndRezeRain(ctx, w, h);
        break;
      case 24:
      default:
        this.paintFinaleActStatic(ctx, w, h, finaleAct);
        break;
    }
  }

  private paintFinaleActStatic(
    ctx: CanvasRenderingContext2D,
    w: number,
    h: number,
    act: number
  ): void {
    switch (act) {
      case 0:
        renderBmw3DModel(ctx, w, h, 'm4', 0.4, 1.1);
        break;
      case 1:
        renderDeathNoteApple3D(ctx, w, h, 0.5);
        break;
      case 2:
        renderPochita3DModel(ctx, w, h, 0.4);
        break;
      case 3:
        AnimePortraitArtist.paintDivergentChicagoFactions(ctx, w, h);
        break;
      case 4:
        AnimePortraitArtist.paintMockingjayHero(ctx, w, h);
        break;
      case 5:
        if (!this.tryPaintEnhanced(ctx, w, h, 'rainCouple', 'contain', 0.96)) {
          AnimePortraitArtist.paintKanekiToukaEmbrace(ctx, w, h);
        }
        break;
      case 6:
      default: {
        // Gran Sello Final Fase VI: Eclipse Dorado de 7 Estrellas coronando la Lycoris eterna
        Botanical3DSource.paintDemoLycoris3D(ctx, w, h, 0.9, 0.55);
        const cx = w * 0.5;
        const cy = h * 0.45;
        const rRing = Math.min(w, h) * 0.4;
        ctx.save();
        ctx.strokeStyle = '#f2d075';
        ctx.lineWidth = 3.2;
        ctx.beginPath();
        ctx.arc(cx, cy, rRing, 0, Math.PI * 2);
        ctx.stroke();
        ctx.strokeStyle = '#a51d35';
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.arc(cx, cy, rRing * 1.07, 0, Math.PI * 2);
        ctx.stroke();

        // 7 estrellas orbitales simbolizando los 7 universos unidos
        for (let s = 0; s < 7; s++) {
          const ang = (s / 7) * Math.PI * 2 - Math.PI * 0.5;
          const sx = cx + Math.cos(ang) * rRing;
          const sy = cy + Math.sin(ang) * rRing;
          ctx.fillStyle = '#fff3c4';
          ctx.beginPath();
          ctx.arc(sx, sy, 4.5, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
        break;
      }
    }
  }

  private tryPaintEnhanced(
    ctx: CanvasRenderingContext2D,
    w: number,
    h: number,
    key: SourceArtKey,
    fitMode: 'contain' | 'cover',
    zoomBase: number,
    focalY = 0.5
  ): boolean {
    return AnimePortraitArtist.paintEnhancedSourceArtwork(ctx, w, h, key, fitMode, zoomBase, focalY);
  }

  private paintAnimatedEffects(
    ctx: CanvasRenderingContext2D,
    w: number,
    h: number,
    sceneKey: ComposerSceneKey,
    time: number,
    particleScale: number,
    finaleAct: number,
    cursor?: { x: number; y: number; active: boolean }
  ): void {
    const day = Number(sceneKey);

    if (sceneKey === 'demo-bouquet' || day === 23) {
      this.overlayFloralPollen(ctx, w, h, time, particleScale, day === 23);
    } else if (sceneKey === 'demo-lycoris' || day === 2) {
      this.overlayEmbers(ctx, w, h, time, Math.round(18 * particleScale), '#f2cb72', '#d62839');
    } else if (sceneKey === 'demo-characters' || day === 1) {
      this.overlayRain(ctx, w, h, time, Math.round(30 * particleScale));
    } else if (sceneKey === 'demo-bmw' || day === 4 || day === 10 || day === 17) {
      this.overlayHeadlightBeams(ctx, w, h, time, day === 17, day === 4 || sceneKey === 'demo-bmw');
    } else if (day === 3 || day === 11) {
      this.overlayFallingFeathers(ctx, w, h, time, Math.round(9 * particleScale), day === 11);
      this.overlayWarmHalo(ctx, w * 0.5, h * 0.46, w * 0.16, time, 'rgba(214, 40, 57, 0.24)');
    } else if (day === 5 || day === 12) {
      this.overlayEmbers(ctx, w, h, time, Math.round(30 * particleScale), '#ffd17a', '#ff4757');
    } else if (day === 6 || day === 13 || day === 20) {
      this.overlaySpeedStreaks(ctx, w, h, time, Math.round(14 * particleScale), day === 20);
    } else if (day === 7) {
      this.overlaySteam(ctx, w * 0.35, h * 0.52, h * 0.85, time);
      this.overlaySteam(ctx, w * 0.54, h * 0.65, h * 0.85, time + 1.4);
      this.overlayRain(ctx, w, h, time, Math.round(14 * particleScale));
    } else if (day === 8 || day === 16) {
      this.overlayChainSparks(ctx, w, h, time, Math.round(18 * particleScale));
    } else if (day === 9) {
      this.overlayEmbers(ctx, w, h, time, Math.round(12 * particleScale), '#ffe39e', '#d62839');
    } else if (day === 14) {
      this.overlayEmbers(ctx, w, h, time, Math.round(22 * particleScale), '#ff4b5e', '#f5cd79');
    } else if (day === 15) {
      this.overlaySearchlight(ctx, w, h, time);
    } else if (day === 18) {
      this.overlayDuelSparks(ctx, w, h, time, Math.round(18 * particleScale));
    } else if (day === 19) {
      this.overlayDandelionSeeds(ctx, w, h, time, Math.round(20 * particleScale));
    } else if (day === 21) {
      this.overlaySunsetBirds(ctx, w, h, time);
    } else if (day === 22) {
      this.overlayRain(ctx, w, h, time, Math.round(32 * particleScale));
      this.overlayWarmHalo(ctx, w * 0.5, h * 0.44, w * 0.22, time, 'rgba(255, 118, 138, 0.2)');
    } else if (day === 24) {
      const actMod = time % FINALE_ACT_SECONDS;
      const fade = Math.min(smoothstep(0, 0.45, actMod), 1 - smoothstep(FINALE_ACT_SECONDS - 0.45, FINALE_ACT_SECONDS, actMod));
      if (finaleAct === 0) this.overlayHeadlightBeams(ctx, w, h, time, true);
      else if (finaleAct === 5) this.overlayRain(ctx, w, h, time, Math.round(28 * particleScale));
      else this.overlayFloralPollen(ctx, w, h, time, particleScale * fade, true);
    }

    if (cursor?.active) {
      this.overlayCursorLantern(ctx, w, h, cursor);
    }
  }

  private overlayCursorLantern(
    ctx: CanvasRenderingContext2D,
    w: number,
    h: number,
    cursor: { x: number; y: number; active: boolean }
  ): void {
    const cx = cursor.x * w;
    const cy = cursor.y * h;
    const g = ctx.createRadialGradient(cx, cy, 3, cx, cy, w * 0.2);
    g.addColorStop(0, 'rgba(248, 224, 178, 0.28)');
    g.addColorStop(0.5, 'rgba(214, 40, 57, 0.14)');
    g.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
  }

  private overlayWarmHalo(
    ctx: CanvasRenderingContext2D,
    cx: number,
    cy: number,
    radius: number,
    time: number,
    color: string
  ): void {
    const pulse = 0.82 + 0.18 * Math.sin(time * 2.1);
    const g = ctx.createRadialGradient(cx, cy, 4, cx, cy, radius * pulse);
    g.addColorStop(0, color);
    g.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = g;
    ctx.fillRect(cx - radius, cy - radius, radius * 2, radius * 2);
  }

  private overlayFloralPollen(
    ctx: CanvasRenderingContext2D,
    w: number,
    h: number,
    time: number,
    particleScale: number,
    vivid: boolean
  ): void {
    const count = Math.round((vivid ? 30 : 22) * particleScale);
    for (let i = 0; i < count; i++) {
      const px = w * (0.14 + ((i * 0.37 + Math.sin(time * 0.4 + i) * 0.04) % 0.72));
      const py = h * (0.88 - ((time * 0.09 + i * 0.19) % 0.76));
      const sz = i % 3 === 0 ? 2.6 : 1.7;
      ctx.fillStyle = i % 3 === 0 ? '#ffe59e' : i % 2 === 0 ? '#ff6b81' : '#ffffff';
      ctx.beginPath();
      ctx.arc(px, py, sz, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  private overlayRain(
    ctx: CanvasRenderingContext2D,
    w: number,
    h: number,
    time: number,
    count: number
  ): void {
    ctx.save();
    for (let i = 0; i < count; i++) {
      const speed = 150 + (i % 5) * 32;
      const startX = (Math.sin(i * 39.3) * 0.5 + 0.5) * (w + 60);
      const y = (i * 23 + time * speed) % (h * 0.94);
      const x = (startX - y * 0.2 + w) % w;
      const len = 5 + (i % 3) * 3;
      const alpha = 0.24 + (i % 3) * 0.12;

      ctx.strokeStyle =
        i % 7 === 0 ? `rgba(242, 205, 138, ${alpha * 0.82})` : `rgba(222, 228, 240, ${alpha * 0.78})`;
      ctx.lineWidth = 0.65;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x - len * 0.2, y + len);
      ctx.stroke();
    }
    ctx.restore();
  }

  private overlayHeadlightBeams(
    ctx: CanvasRenderingContext2D,
    w: number,
    h: number,
    time: number,
    roadMotion: boolean,
    winterSnow = false
  ): void {
    ctx.save();
    if (winterSnow) {
      // Nieve invernal discreta y reflejo sutil en asfalto sin tapar parrilla ni faros
      for (let i = 0; i < 16; i++) {
        const px = ((Math.sin(i * 31.7) * 0.5 + 0.5) * w + Math.sin(time * 0.9 + i) * 10 + w) % w;
        const py = ((i * 19 + time * (22 + (i % 4) * 6)) % (h * 0.85));
        ctx.fillStyle = i % 5 === 0 ? 'rgba(255, 108, 122, 0.72)' : 'rgba(244, 244, 250, 0.72)';
        ctx.fillRect(px, py, 1.8, 1.8);
      }
    } else {
      // Destellos puntuales limpios sobre faros 3D sin manchas blancas gigantes
      const pulse = 0.65 + 0.35 * Math.sin(time * 2.5);
      [w * 0.37, w * 0.59].forEach((hx) => {
        ctx.fillStyle = `rgba(255, 248, 224, ${0.58 * pulse})`;
        ctx.beginPath();
        ctx.ellipse(hx, h * 0.59, 6, 2.5, 0, 0, Math.PI * 2);
        ctx.fill();
      });
    }

    if (roadMotion) {
      ctx.strokeStyle = 'rgba(240, 215, 165, 0.42)';
      ctx.lineWidth = 1.8;
      for (let i = 0; i < 6; i++) {
        const p = (time * 1.4 + i / 6) % 1;
        const y = h * 0.78 + p * h * 0.2;
        const spread = p * w * 0.34;
        ctx.beginPath();
        ctx.moveTo(w * 0.5 - spread - 10, y);
        ctx.lineTo(w * 0.5 - spread, y + 3.5);
        ctx.moveTo(w * 0.5 + spread + 10, y);
        ctx.lineTo(w * 0.5 + spread, y + 3.5);
        ctx.stroke();
      }
    }
    ctx.restore();
  }

  private overlaySteam(
    ctx: CanvasRenderingContext2D,
    x: number,
    yStart: number,
    h: number,
    time: number
  ): void {
    ctx.save();
    for (let s = 0; s < 3; s++) {
      const sway = Math.sin(time * 1.9 + s * 1.7) * 10;
      const grad = ctx.createLinearGradient(x, yStart, x, yStart - h * 0.32);
      grad.addColorStop(0, 'rgba(242, 228, 206, 0.55)');
      grad.addColorStop(1, 'rgba(242, 228, 206, 0)');
      ctx.strokeStyle = grad;
      ctx.lineWidth = 6 - s * 1.2;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(x + (s - 1) * 9, yStart);
      ctx.bezierCurveTo(
        x - sway,
        yStart - h * 0.1,
        x + sway * 1.2,
        yStart - h * 0.21,
        x + sway * 0.4,
        yStart - h * 0.32
      );
      ctx.stroke();
    }
    ctx.restore();
  }

  private overlayEmbers(
    ctx: CanvasRenderingContext2D,
    w: number,
    h: number,
    time: number,
    count: number,
    colA: string,
    colB: string
  ): void {
    for (let i = 0; i < count; i++) {
      const p = (time * (0.28 + (i % 4) * 0.08) + i / Math.max(1, count)) % 1;
      const x = w * (0.15 + ((i * 0.29) % 0.7)) + Math.sin(time * 2.1 + i) * 14;
      const y = h * (0.94 - p * 0.84);
      ctx.fillStyle = i % 2 === 0 ? colA : colB;
      ctx.beginPath();
      ctx.arc(x, y, 1.8 + (i % 2) * 1.1, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  private overlayFallingFeathers(
    ctx: CanvasRenderingContext2D,
    w: number,
    h: number,
    time: number,
    count: number,
    includeEyeGlow: boolean
  ): void {
    if (includeEyeGlow) {
      const pulse = 0.65 + 0.35 * Math.sin(time * 2.8);
      const g = ctx.createRadialGradient(w * 0.38, h * 0.28, 2, w * 0.38, h * 0.28, w * 0.12);
      g.addColorStop(0, `rgba(255, 65, 85, ${0.42 * pulse})`);
      g.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, w, h);
    }

    for (let i = 0; i < count; i++) {
      const y = ((time * 24 + i * 38) % (h * 0.85)) + h * 0.06;
      const x = w * (0.18 + ((i * 0.21) % 0.68)) + Math.sin(time * 1.9 + i) * 14;
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(Math.sin(time * 1.6 + i) * 0.5 + 0.4);
      ctx.fillStyle = i % 3 === 0 ? 'rgba(235, 224, 210, 0.72)' : 'rgba(214, 40, 57, 0.6)';
      ctx.beginPath();
      ctx.ellipse(0, 0, 9, 2.5, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }

  private overlaySpeedStreaks(
    ctx: CanvasRenderingContext2D,
    w: number,
    h: number,
    time: number,
    count: number,
    dualBike: boolean
  ): void {
    ctx.save();
    for (let i = 0; i < count; i++) {
      const sx = ((w - ((time * 210 + i * 55) % (w + 90))) + w) % w;
      const sy = h * (0.24 + (i % 7) * 0.09);
      ctx.strokeStyle = i % 3 === 0 ? 'rgba(245, 210, 140, 0.5)' : 'rgba(214, 40, 57, 0.42)';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(sx, sy);
      ctx.lineTo(sx + 28, sy);
      ctx.stroke();
    }
    if (dualBike) {
      this.overlayWarmHalo(ctx, w * 0.5, h * 0.32, w * 0.28, time, 'rgba(255, 232, 190, 0.24)');
    }
    ctx.restore();
  }

  private overlayChainSparks(
    ctx: CanvasRenderingContext2D,
    w: number,
    h: number,
    time: number,
    count: number
  ): void {
    const pulse = 0.65 + 0.35 * Math.sin(time * 3.1);
    this.overlayWarmHalo(ctx, w * 0.5, h * 0.52, w * 0.28, time, `rgba(255, 145, 55, ${0.26 * pulse})`);
    for (let i = 0; i < count; i++) {
      const a = (i / Math.max(1, count)) * Math.PI * 2 + time * 1.4;
      const dist = Math.min(w, h) * (0.24 + 0.1 * Math.sin(time * 3 + i));
      const x = w * 0.5 + Math.cos(a) * dist;
      const y = h * 0.52 + Math.sin(a) * dist * 0.8;
      ctx.fillStyle = i % 2 === 0 ? '#ffd77a' : '#ff6f3c';
      ctx.fillRect(x - 1.5, y - 1.5, 3, 3);
    }
  }

  private overlayFlyingRavens(
    ctx: CanvasRenderingContext2D,
    w: number,
    h: number,
    time: number
  ): void {
    ctx.save();
    for (let b = 0; b < 3; b++) {
      const p = (time * 0.18 + b * 0.28) % 1;
      const bx = w * (0.22 + p * 0.62);
      const by = h * (0.48 - b * 0.12 - Math.sin(p * Math.PI) * 0.12);
      const flap = Math.sin(time * 8 + b * 2.1) * 8;
      ctx.strokeStyle = b === 1 ? '#f5cd79' : '#e8e3de';
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.moveTo(bx - 12, by + flap);
      ctx.quadraticCurveTo(bx - 4, by - 4, bx, by);
      ctx.quadraticCurveTo(bx + 4, by - 4, bx + 12, by + flap);
      ctx.stroke();
    }
    ctx.restore();
  }

  private overlaySearchlight(
    ctx: CanvasRenderingContext2D,
    w: number,
    h: number,
    time: number
  ): void {
    const cx = w * 0.5 + Math.sin(time * 0.65) * w * 0.26;
    const grad = ctx.createLinearGradient(w * 0.5, h * 0.88, cx, h * 0.14);
    grad.addColorStop(0, 'rgba(214, 188, 146, 0.15)');
    grad.addColorStop(0.65, 'rgba(214, 188, 146, 0.06)');
    grad.addColorStop(1, 'rgba(214, 188, 146, 0.0)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.moveTo(w * 0.485, h * 0.88);
    ctx.lineTo(cx - w * 0.055, h * 0.1);
    ctx.lineTo(cx + w * 0.055, h * 0.1);
    ctx.lineTo(w * 0.515, h * 0.88);
    ctx.closePath();
    ctx.fill();
  }

  private overlayDuelSparks(
    ctx: CanvasRenderingContext2D,
    w: number,
    h: number,
    time: number,
    count: number
  ): void {
    for (let i = 0; i < count; i++) {
      const leftSide = i % 2 === 0;
      const x = w * (leftSide ? 0.28 : 0.72) + Math.sin(time * 2 + i) * 18;
      const y = ((time * 28 + i * 27) % (h * 0.78)) + h * 0.12;
      ctx.fillStyle = leftSide ? '#ff4a5f' : '#85c4ff';
      ctx.fillRect(x - 1.5, y - 1.5, 3, 3);
    }
  }

  private overlayDandelionSeeds(
    ctx: CanvasRenderingContext2D,
    w: number,
    h: number,
    time: number,
    count: number
  ): void {
    ctx.save();
    for (let i = 0; i < count; i++) {
      const p = (time * 0.15 + i / Math.max(1, count)) % 1;
      const sx = w * 0.38 + p * w * 0.52;
      const sy = h * (0.48 - Math.sin(p * Math.PI) * 0.24) + Math.sin(time * 2 + i) * 6;
      ctx.strokeStyle = 'rgba(255, 240, 200, 0.78)';
      ctx.lineWidth = 1.1;
      ctx.beginPath();
      ctx.arc(sx, sy, 2.2, 0, Math.PI * 2);
      ctx.moveTo(sx, sy);
      ctx.lineTo(sx - 5, sy + 5);
      ctx.stroke();
    }
    ctx.restore();
  }

  private overlaySunsetBirds(
    ctx: CanvasRenderingContext2D,
    w: number,
    h: number,
    time: number
  ): void {
    this.overlayWarmHalo(ctx, w * 0.5, h * 0.34, w * 0.24, time, 'rgba(255, 196, 110, 0.28)');
    this.overlayFlyingRavens(ctx, w, h, time * 0.8);
  }
}
