import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  MASTER_CONFIG,
  QualityPreset,
  ResolvedQualityLevel,
} from '../../configuration/masterConfig';
import { getCalibratedGlyphAtlas } from '../atlas/CalibratedGlyphAtlas';
import {
  advanceSequenceBake,
  getOrStartPrecomputedSequence,
} from '../hybrid/AsciiBakeCache';
import { getSceneArtProfile, HybridRenderMode } from '../hybrid/SceneArtProfiles';
import { InteractiveHotspot } from '../core/types';
import { DiegeticSecretLayer } from '../overlay/DiegeticSecretLayer';
import { ComposerSceneKey, HighDefSceneComposer } from '../sources/HighDefSceneComposer';
import { getInternalSourceImage, subscribeSourceLoaded } from '../sources/InternalArtLoader';
import { Canvas2DAsciiFallback } from '../webgl/Canvas2DAsciiFallback';
import { PaletteMode, ToneParams, WebGL2AsciiPipeline } from '../webgl/WebGL2AsciiPipeline';

export interface AsciiRenderTelemetry {
  backend: 'webgl2' | 'canvas2d';
  renderMode: HybridRenderMode;
  cols: number;
  rows: number;
  charCount: number;
  targetFps: number;
  fps: number;
  renderedFps: number;
  rafFps: number;
  frameMs: number;
  p95FrameMs: number;
  maxFrameMs: number;
  slowFrames: number;
  bakeMs: number;
  bufferKB: number;
  uploadKB: number;
  drawCalls: number;
  qualityResolved: ResolvedQualityLevel;
  heapMb?: number;
  gpuRenderer?: string;
}

interface CanvasAsciiRendererProps {
  day?: number;
  sceneKey?: ComposerSceneKey;
  replayToken?: number;
  quality?: QualityPreset;
  renderMode?: HybridRenderMode;
  customCols?: number;
  paletteMode?: PaletteMode;
  isPaused?: boolean;
  fixedTime?: number;
  zoom?: number;
  hotspots?: InteractiveHotspot[];
  activeHotspotIds?: string[];
  onToggleHotspot?: (id: string) => void;
  hideSecretOverlay?: boolean;
  revealAllSecrets?: boolean;
  showRawSource?: boolean;
  splitCompare?: boolean;
  onMetricsUpdate?: (fps: number, frameMs: number, telemetry?: AsciiRenderTelemetry) => void;
  className?: string;
}

export const CanvasAsciiRenderer: React.FC<CanvasAsciiRendererProps> = ({
  day = 1,
  sceneKey,
  replayToken = 0,
  quality = 'auto',
  renderMode,
  customCols,
  paletteMode = 'truecolor',
  isPaused = false,
  fixedTime,
  zoom = 1,
  hotspots = [],
  activeHotspotIds = [],
  onToggleHotspot,
  hideSecretOverlay = false,
  revealAllSecrets = false,
  showRawSource = false,
  splitCompare = false,
  onMetricsUpdate,
  className = '',
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const asciiCanvasRef = useRef<HTMLCanvasElement>(null);
  const compareCanvasRef = useRef<HTMLCanvasElement>(null);
  const overlayCanvasRef = useRef<HTMLCanvasElement>(null);

  const resolvedSceneKey: ComposerSceneKey = sceneKey !== undefined ? sceneKey : day;
  const profile = useMemo(() => getSceneArtProfile(resolvedSceneKey), [resolvedSceneKey]);

  const initialQuality: ResolvedQualityLevel = quality === 'auto' ? 'high' : quality;
  const [resolvedQuality, setResolvedQuality] = useState<ResolvedQualityLevel>(initialQuality);
  const [adaptiveModeOverride, setAdaptiveModeOverride] = useState<HybridRenderMode | null>(null);
  const [reducedMotion, setReducedMotion] = useState(false);

  const resolvedQualityRef = useRef<ResolvedQualityLevel>(initialQuality);
  const adaptiveModeRef = useRef<HybridRenderMode | null>(null);
  resolvedQualityRef.current = resolvedQuality;
  adaptiveModeRef.current = adaptiveModeOverride;

  useEffect(() => {
    setResolvedQuality(quality === 'auto' ? 'high' : quality);
    setAdaptiveModeOverride(null);
  }, [quality, resolvedSceneKey, renderMode]);

  useEffect(() => {
    const mq = window.matchMedia?.('(prefers-reduced-motion: reduce)');
    if (!mq) return;
    setReducedMotion(mq.matches);
    const listener = (ev: MediaQueryListEvent) => setReducedMotion(ev.matches);
    mq.addEventListener?.('change', listener);
    return () => mq.removeEventListener?.('change', listener);
  }, []);

  const stateRef = useRef({
    sceneKey: resolvedSceneKey,
    quality,
    renderMode,
    customCols,
    paletteMode,
    isPaused,
    fixedTime,
    hideSecretOverlay,
    revealAllSecrets,
    activeHotspotIds,
    hotspots,
    showRawSource,
    splitCompare,
    reducedMotion,
    onMetricsUpdate,
  });

  stateRef.current = {
    sceneKey: resolvedSceneKey,
    quality,
    renderMode,
    customCols,
    paletteMode,
    isPaused,
    fixedTime,
    hideSecretOverlay,
    revealAllSecrets,
    activeHotspotIds,
    hotspots,
    showRawSource,
    splitCompare,
    reducedMotion,
    onMetricsUpdate,
  };

  const simTimeRef = useRef(0);
  const forceRenderRef = useRef(true);
  const replayTriggerRef = useRef(replayToken);
  const cursorRef = useRef({ x: 0.5, y: 0.5, active: false });
  const pipelineRef = useRef<WebGL2AsciiPipeline | null>(null);
  const syncSizesRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    if (replayTriggerRef.current !== replayToken) {
      replayTriggerRef.current = replayToken;
      simTimeRef.current = 0;
      forceRenderRef.current = true;
    }
  }, [replayToken]);

  useEffect(() => {
    forceRenderRef.current = true;
  }, [
    resolvedSceneKey,
    renderMode,
    customCols,
    paletteMode,
    isPaused,
    fixedTime,
    hideSecretOverlay,
    revealAllSecrets,
    activeHotspotIds,
    showRawSource,
    splitCompare,
    reducedMotion,
  ]);

  useEffect(() => {
    pipelineRef.current?.resetTemporalMemory();
    syncSizesRef.current?.();
    forceRenderRef.current = true;
  }, [resolvedSceneKey, renderMode, resolvedQuality]);

  useEffect(() => {
    const container = containerRef.current;
    const asciiCanvas = asciiCanvasRef.current;
    const compareCanvas = compareCanvasRef.current;
    const overlayCanvas = overlayCanvasRef.current;
    if (!container || !asciiCanvas || !compareCanvas || !overlayCanvas) return;

    const atlas = getCalibratedGlyphAtlas();
    let pipeline = WebGL2AsciiPipeline.tryCreate(asciiCanvas, atlas);
    pipelineRef.current = pipeline;
    const fallbackRenderer = pipeline ? null : new Canvas2DAsciiFallback();
    const composer = new HighDefSceneComposer(640, 360);
    const overlayCtx = overlayCanvas.getContext('2d');
    const compareCtx = compareCanvas.getContext('2d');

    const unsubscribeImg = subscribeSourceLoaded(() => {
      pipeline?.resetTemporalMemory();
      forceRenderRef.current = true;
    });

    let rafId = 0;
    let lastRafNow = performance.now();
    let lastRenderNow = performance.now();
    let metricsWindowStart = performance.now();
    let renderedFramesCount = 0;
    let rafTicksCount = 0;
    let slowFramesWindow = 0;
    const frameTimeSamples: number[] = [];
    let slowStrike = 0;
    let lastBakeMs = 0;
    let lastBufferKB = 0;
    let lastUploadKB = 0;
    let lastDrawCalls = 0;
    let lastCols = 180;
    let lastRows = 80;
    let lastEffectiveMode: HybridRenderMode = renderMode ?? profile.preferredMode;
    let isDisposed = false;

    const syncCanvasSizes = () => {
      const rect = container.getBoundingClientRect();
      const cw = Math.max(280, Math.round(rect.width));
      const ch = Math.max(160, Math.round(rect.height));
      const qLevel = resolvedQualityRef.current;
      const maxDpr = qLevel === 'high' ? 1.75 : qLevel === 'medium' ? 1.35 : 1.0;
      const dpr = Math.min(window.devicePixelRatio || 1, maxDpr);

      const targetW = Math.round(cw * dpr);
      const targetH = Math.round(ch * dpr);

      if (asciiCanvas.width !== targetW || asciiCanvas.height !== targetH) {
        asciiCanvas.width = targetW;
        asciiCanvas.height = targetH;
      }
      if (compareCanvas.width !== targetW || compareCanvas.height !== targetH) {
        compareCanvas.width = targetW;
        compareCanvas.height = targetH;
      }
      if (overlayCanvas.width !== targetW || overlayCanvas.height !== targetH) {
        overlayCanvas.width = targetW;
        overlayCanvas.height = targetH;
      }
      forceRenderRef.current = true;
    };

    syncSizesRef.current = syncCanvasSizes;
    const observer = new ResizeObserver(syncCanvasSizes);
    observer.observe(container);
    syncCanvasSizes();

    const handleVisibilityChange = () => {
      if (!document.hidden && !isDisposed) {
        lastRafNow = performance.now();
        lastRenderNow = 0;
        forceRenderRef.current = true;
      }
    };
    document.addEventListener('visibilitychange', handleVisibilityChange);

    const frame = (now: number) => {
      if (isDisposed) return;
      if (document.hidden) {
        rafId = requestAnimationFrame(frame);
        return;
      }
      rafTicksCount++;

      const st = stateRef.current;
      const dt = Math.min(0.05, Math.max(0.001, (now - lastRafNow) / 1000));
      lastRafNow = now;

      const curProfile = getSceneArtProfile(st.sceneKey);
      const qLevel = resolvedQualityRef.current;
      const preset = MASTER_CONFIG.QUALITY_PRESETS[qLevel];
      const targetFps = st.reducedMotion ? 12 : preset.targetFps;
      const minIntervalMs = 1000 / Math.max(1, targetFps);
      const sinceRender = now - lastRenderNow;
      const shouldRender =
        forceRenderRef.current ||
        (!st.isPaused && st.fixedTime === undefined && !st.reducedMotion && sinceRender >= minIntervalMs * 0.9);

      if (shouldRender) {
        lastRenderNow = now;
        forceRenderRef.current = false;

        if (!st.isPaused && st.fixedTime === undefined && !st.reducedMotion) {
          simTimeRef.current += dt;
        }
        const effectiveTime =
          st.fixedTime !== undefined
            ? st.fixedTime
            : st.reducedMotion
              ? 1.15
              : simTimeRef.current;

        const rect = container.getBoundingClientRect();
        const cw = Math.max(280, rect.width);
        const ch = Math.max(160, rect.height);
        const isMobile = typeof window !== 'undefined' ? window.innerWidth < 768 : cw < 720;

        const idealCols = isMobile ? curProfile.colsMobile : curProfile.colsDesktop;
        const adaptiveCols = Math.max(
          curProfile.minColsFloor,
          Math.round(idealCols * preset.densityScale)
        );
        const cols = st.customCols ?? adaptiveCols;
        const rows = Math.max(36, Math.round((ch / cw) * cols * atlas.glyphAspect));
        lastCols = cols;
        lastRows = rows;

        const srcW = Math.round(curProfile.sourceW * preset.sourceScale);
        const srcH = Math.round(curProfile.sourceH * preset.sourceScale);
        composer.setSize(srcW, srcH);

        const effectiveMode: HybridRenderMode =
          st.renderMode ?? adaptiveModeRef.current ?? curProfile.preferredMode;
        lastEffectiveMode = effectiveMode;

        const tone: ToneParams = {
          exposure: curProfile.exposure,
          gamma: curProfile.gamma,
          blackPoint: curProfile.blackPoint,
          saturation: curProfile.saturation,
          contrast: curProfile.contrast,
          edgeWeight: curProfile.edgeWeight,
          edgeThreshold: curProfile.edgeThreshold,
          temporalDecay: effectiveMode === 'precomputed' ? 1.0 : 0.84,
          paletteMode: st.paletteMode,
        };

        const workStart = performance.now();

        if (st.showRawSource || st.splitCompare) {
          const fullSrc = composer.render(
            st.sceneKey,
            effectiveTime,
            cursorRef.current,
            preset.particleScale
          );
          if (compareCtx) {
            compareCtx.clearRect(0, 0, compareCanvas.width, compareCanvas.height);
            if (st.showRawSource) {
              compareCtx.drawImage(fullSrc, 0, 0, compareCanvas.width, compareCanvas.height);
            } else if (st.splitCompare) {
              const halfW = compareCanvas.width * 0.5;
              compareCtx.save();
              compareCtx.beginPath();
              compareCtx.rect(0, 0, halfW, compareCanvas.height);
              compareCtx.clip();
              compareCtx.drawImage(fullSrc, 0, 0, compareCanvas.width, compareCanvas.height);
              compareCtx.restore();
            }
          }
          if (!st.showRawSource && pipeline && !pipeline.isContextLost()) {
            const stats = pipeline.renderDynamic(fullSrc, cols, rows, tone);
            lastDrawCalls = stats.drawCalls;
            lastUploadKB = stats.uploadKB;
            lastBufferKB = Math.round((srcW * srcH * 4) / 1024);
            lastBakeMs = 0;
          } else {
            lastDrawCalls = 1;
            lastUploadKB = 0;
          }
        } else if (pipeline && !pipeline.isContextLost()) {
          if (compareCtx) {
            compareCtx.clearRect(0, 0, compareCanvas.width, compareCanvas.height);
          }

          if (effectiveMode === 'hybrid') {
            const layers = composer.getStaticAndAnimatedLayers(
              st.sceneKey,
              effectiveTime,
              cursorRef.current,
              preset.particleScale
            );
            const stats = pipeline.renderHybrid(
              layers.staticCanvas,
              layers.staticSignature,
              layers.animCanvas,
              layers.camera,
              cols,
              rows,
              tone
            );
            lastDrawCalls = stats.drawCalls;
            lastUploadKB = stats.uploadKB;
            lastBakeMs = layers.bakeMs;
            lastBufferKB = layers.bufferKB;
          } else if (effectiveMode === 'precomputed') {
            const extReady =
              st.sceneKey === 'demo-characters' ||
              st.sceneKey === 'demo-bmw' ||
              st.sceneKey === 1 ||
              st.sceneKey === 4 ||
              st.sceneKey === 7 ||
              st.sceneKey === 12 ||
              st.sceneKey === 13 ||
              st.sceneKey === 24
                ? Boolean(
                    getInternalSourceImage(
                      st.sceneKey === 'demo-bmw' || st.sceneKey === 4
                        ? 'bmw'
                        : st.sceneKey === 7
                          ? 'anteiku'
                          : st.sceneKey === 12
                            ? 'arena'
                            : st.sceneKey === 13
                              ? 'motogp'
                              : 'rainCouple'
                    )
                  )
                : false;
            const seqSig = `pre|${String(st.sceneKey)}|${cols}x${rows}|ext=${extReady ? 1 : 0}`;
            const seq = getOrStartPrecomputedSequence(seqSig, cols, rows, curProfile);
            if (seq.frames.length < seq.targetFrameCount) {
              advanceSequenceBake(
                seq,
                curProfile,
                (sampleT) => composer.render(st.sceneKey, sampleT, undefined, preset.particleScale),
                1
              );
            }
            const frameIdx =
              seq.frames.length > 0
                ? Math.floor(Math.max(0, effectiveTime) * seq.fps) % seq.frames.length
                : 0;
            const cellBytes = seq.frames[frameIdx];
            if (cellBytes) {
              const stats = pipeline.renderPrecomputed(cellBytes, cols, rows, tone);
              lastDrawCalls = stats.drawCalls;
              lastUploadKB = stats.uploadKB;
              lastBakeMs = seq.bakeMs;
              lastBufferKB = seq.bufferKB;
            }
          } else {
            const srcCanvas = composer.render(
              st.sceneKey,
              effectiveTime,
              cursorRef.current,
              preset.particleScale
            );
            const stats = pipeline.renderDynamic(srcCanvas, cols, rows, tone);
            lastDrawCalls = stats.drawCalls;
            lastUploadKB = stats.uploadKB;
            lastBufferKB = Math.round((srcW * srcH * 4) / 1024);
            lastBakeMs = 0;
          }
        } else if (fallbackRenderer) {
          const srcCanvas = composer.render(
            st.sceneKey,
            effectiveTime,
            cursorRef.current,
            preset.particleScale
          );
          fallbackRenderer.render(
            asciiCanvas,
            srcCanvas,
            atlas,
            cols,
            rows,
            st.paletteMode,
            curProfile.contrast
          );
          lastDrawCalls = 1;
          lastUploadKB = Math.round((srcW * srcH * 4) / 1024);
          lastBufferKB = lastUploadKB;
          lastBakeMs = 0;
        }

        const dayNum = Number(st.sceneKey);
        if (!st.hideSecretOverlay && Number.isFinite(dayNum) && dayNum >= 1 && dayNum <= 24) {
          DiegeticSecretLayer.renderToOverlay(
            overlayCanvas,
            dayNum,
            cols,
            rows,
            atlas,
            st.revealAllSecrets
          );
        } else if (overlayCtx) {
          overlayCtx.clearRect(0, 0, overlayCanvas.width, overlayCanvas.height);
        }

        const workMs = performance.now() - workStart;
        renderedFramesCount++;
        if (workMs > 16.7) slowFramesWindow++;
        frameTimeSamples.push(workMs);
        if (frameTimeSamples.length > 60) frameTimeSamples.shift();
      }

      const elapsed = now - metricsWindowStart;
      if (elapsed >= 800) {
        const renderedFps = Math.max(0, Math.round((renderedFramesCount * 1000) / elapsed));
        const rafFps = Math.max(0, Math.round((rafTicksCount * 1000) / elapsed));

        const sorted = [...frameTimeSamples].sort((a, b) => a - b);
        const avgMs =
          sorted.length > 0
            ? +(sorted.reduce((acc, v) => acc + v, 0) / sorted.length).toFixed(2)
            : 0;
        const p95Ms =
          sorted.length > 0
            ? +sorted[Math.min(sorted.length - 1, Math.floor(sorted.length * 0.95))].toFixed(2)
            : 0;
        const maxMs = sorted.length > 0 ? +sorted[sorted.length - 1].toFixed(2) : 0;

        // Degradación ordenada (Sección 10): nunca bajar de minColsFloor; priorizar precalculado si el equipo sufre
        if (st.quality === 'auto' && !st.renderMode && !st.isPaused && !st.reducedMotion) {
          if (avgMs > 20 || (renderedFps > 0 && renderedFps < 22)) {
            slowStrike++;
            if (slowStrike >= 3) {
              if (resolvedQualityRef.current === 'high') {
                setResolvedQuality('medium');
                slowStrike = 0;
              } else if (
                resolvedQualityRef.current === 'medium' &&
                adaptiveModeRef.current !== 'precomputed'
              ) {
                setAdaptiveModeOverride('precomputed');
                slowStrike = 0;
              } else if (resolvedQualityRef.current === 'medium') {
                setResolvedQuality('low');
                slowStrike = 0;
              }
            }
          } else {
            slowStrike = Math.max(0, slowStrike - 1);
          }
        }

        const perfMem = (performance as unknown as { memory?: { usedJSHeapSize: number } }).memory;
        const heapMb = perfMem ? +(perfMem.usedJSHeapSize / (1024 * 1024)).toFixed(1) : undefined;
        const hwInfo = pipeline?.getHardwareInfo();

        st.onMetricsUpdate?.(renderedFps, avgMs, {
          backend: pipeline && !pipeline.isContextLost() ? 'webgl2' : 'canvas2d',
          renderMode: lastEffectiveMode,
          cols: lastCols,
          rows: lastRows,
          charCount: lastCols * lastRows,
          targetFps,
          fps: renderedFps,
          renderedFps,
          rafFps,
          frameMs: avgMs,
          p95FrameMs: p95Ms,
          maxFrameMs: maxMs,
          slowFrames: slowFramesWindow,
          bakeMs: lastBakeMs,
          bufferKB: lastBufferKB,
          uploadKB: lastUploadKB,
          drawCalls: lastDrawCalls,
          qualityResolved: resolvedQualityRef.current,
          heapMb,
          gpuRenderer: hwInfo?.renderer,
        });

        metricsWindowStart = now;
        renderedFramesCount = 0;
        rafTicksCount = 0;
        slowFramesWindow = 0;
      }

      rafId = requestAnimationFrame(frame);
    };

    rafId = requestAnimationFrame(frame);

    return () => {
      isDisposed = true;
      cancelAnimationFrame(rafId);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      observer.disconnect();
      unsubscribeImg();
      pipelineRef.current = null;
      syncSizesRef.current = null;
      pipeline?.dispose();
      pipeline = null;
    };
  }, []);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = containerRef.current?.getBoundingClientRect();
    if (!rect || rect.width <= 0 || rect.height <= 0) return;
    cursorRef.current = {
      x: (e.clientX - rect.left) / rect.width,
      y: (e.clientY - rect.top) / rect.height,
      active: true,
    };
  };

  return (
    <div
      ref={containerRef}
      onMouseMove={handleMouseMove}
      onMouseLeave={() => {
        cursorRef.current.active = false;
      }}
      className={`relative overflow-hidden bg-[#050508] select-none ${className}`}
    >
      <div
        className="w-full h-full transition-transform duration-300 ease-out"
        style={{ transform: zoom !== 1 ? `scale(${zoom})` : undefined }}
      >
        <canvas
          ref={asciiCanvasRef}
          className="block w-full h-full"
          style={{ opacity: showRawSource ? 0 : 1 }}
        />

        <canvas
          ref={compareCanvasRef}
          className={
            showRawSource || splitCompare
              ? 'pointer-events-none absolute inset-0 block w-full h-full'
              : 'hidden'
          }
        />

        <canvas
          ref={overlayCanvasRef}
          className="pointer-events-none absolute inset-0 block w-full h-full"
        />

        {splitCompare && !showRawSource && (
          <>
            <div className="pointer-events-none absolute inset-y-0 left-1/2 w-[1.5px] bg-[#E8E3DE]/70" />
            <div className="pointer-events-none absolute top-2 left-2 px-2 py-0.5 bg-[#050508]/80 text-[10px] font-mono text-[#E8E3DE] rounded">
              FUENTE HD
            </div>
            <div className="pointer-events-none absolute top-2 right-2 px-2 py-0.5 bg-[#050508]/80 text-[10px] font-mono text-[#B89B59] rounded">
              ASCII GPU ({renderMode ?? profile.preferredMode.toUpperCase()})
            </div>
          </>
        )}

        {!hideSecretOverlay &&
          hotspots.map((spot) => {
            const isActive = activeHotspotIds.includes(spot.id);
            return (
              <div
                key={spot.id}
                style={{ left: `${spot.x * 100}%`, top: `${spot.y * 100}%` }}
                className="absolute -translate-x-1/2 -translate-y-1/2 flex flex-col items-center pointer-events-auto"
              >
                <button
                  type="button"
                  onClick={() => onToggleHotspot?.(spot.id)}
                  title={spot.label}
                  aria-label={spot.label}
                  className={`rounded-full transition-all duration-300 cursor-pointer ${
                    isActive
                      ? 'w-5 h-5 border-2 border-[#B89B59] bg-[#A51D35]/55 shadow-[0_0_12px_rgba(184,155,89,0.65)]'
                      : 'w-4 h-4 border border-[#E8E3DE]/45 bg-[#050508]/45 hover:scale-125 hover:border-[#A51D35]'
                  }`}
                />
                {isActive && spot.revealedText && (
                  <span className="mt-1 px-1.5 py-0.5 rounded bg-[#09090D]/90 border border-[#B89B59]/60 text-[10px] font-mono text-[#B89B59] whitespace-nowrap pointer-events-none">
                    {spot.revealedText}
                  </span>
                )}
              </div>
            );
          })}
      </div>
    </div>
  );
};
