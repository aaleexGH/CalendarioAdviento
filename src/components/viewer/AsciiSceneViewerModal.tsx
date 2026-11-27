import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion';
import {
  X,
  Play,
  Pause,
  RotateCcw,
  ZoomIn,
  ZoomOut,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';
import { DaySceneDefinition } from '../../scenes/scenesCatalog';
import { CanvasAsciiRenderer } from '../../ascii-engine/renderers/CanvasAsciiRenderer';
import { QualityPreset } from '../../configuration/masterConfig';

interface AsciiSceneViewerModalProps {
  scene: DaySceneDefinition | null;
  quality: QualityPreset;
  onClose: () => void;
  onNavigateDay: (direction: 'prev' | 'next') => void;
  hasPrev: boolean;
  hasNext: boolean;
}

export const AsciiSceneViewerModal: React.FC<AsciiSceneViewerModalProps> = ({
  scene,
  quality,
  onClose,
  onNavigateDay,
  hasPrev,
  hasNext,
}) => {
  const shouldReduceMotion = useReducedMotion();
  const [isPaused, setIsPaused] = useState(false);
  const [zoom, setZoom] = useState(1);
  const [replayKey, setReplayKey] = useState(0);

  useEffect(() => {
    if (!scene) return;
    setIsPaused(false);
    setZoom(1);
  }, [scene]);

  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (!scene) return;
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [scene, onClose]);

  if (!scene) return null;

  return (
    <AnimatePresence>
      <div
        className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-5 overflow-y-auto"
        role="dialog"
        aria-modal="true"
        aria-labelledby="scene-modal-title"
      >
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: shouldReduceMotion ? 0 : 0.25 }}
          className="fixed inset-0 bg-[#07070A]/96"
          onClick={onClose}
        />

        {/* Viñeta de cine a pantalla amplia: ilustración ASCII limpia + frase revelada automáticamente */}
        <motion.div
          initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, scale: 0.97, y: 12 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, scale: 0.98, y: 8 }}
          transition={{ duration: shouldReduceMotion ? 0 : 0.35, ease: [0.16, 1, 0.3, 1] }}
          className="relative z-10 w-full max-w-6xl max-h-[95vh] overflow-y-auto rounded-xl border border-[#E8E3DE]/14 bg-[#0D0B10] p-4 sm:p-6 shadow-[0_30px_90px_rgba(0,0,0,0.98)] text-[#E8E3DE]"
        >
          {/* Cabecera minimalista de capítulo y controles discretos */}
          <div className="flex flex-wrap items-center justify-between gap-2 pb-3 mb-3 border-b border-[#E8E3DE]/10">
            <div className="flex items-center space-x-3">
              <div className="flex items-center space-x-1">
                {hasPrev && (
                  <button
                    type="button"
                    onClick={() => onNavigateDay('prev')}
                    className="p-1.5 rounded hover:bg-[#E8E3DE]/10 text-[#E8E3DE]/70 hover:text-[#B89B59] cursor-pointer"
                    title="Día anterior"
                    aria-label="Día anterior"
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </button>
                )}
                {hasNext && (
                  <button
                    type="button"
                    onClick={() => onNavigateDay('next')}
                    className="p-1.5 rounded hover:bg-[#E8E3DE]/10 text-[#E8E3DE]/70 hover:text-[#B89B59] cursor-pointer"
                    title="Día siguiente"
                    aria-label="Día siguiente"
                  >
                    <ChevronRight className="w-4 h-4" />
                  </button>
                )}
              </div>

              <span className="font-serif italic text-xs sm:text-sm text-[#B89B59]/90">
                Día {String(scene.day).padStart(2, '0')} · {scene.themeLabel}
              </span>
              <span className="text-[#E8E3DE]/20">|</span>
              <h2
                id="scene-modal-title"
                className="font-serif text-lg sm:text-2xl font-light text-[#E8E3DE] tracking-wide"
              >
                {scene.title}
              </h2>
            </div>

            {/* Controles discretos de reproducción sobre el margen */}
            <div className="flex items-center space-x-1.5">
              <button
                type="button"
                onClick={() => setIsPaused(!isPaused)}
                className="p-1.5 rounded hover:bg-[#E8E3DE]/10 text-[#E8E3DE]/70 hover:text-[#B89B59] cursor-pointer"
                title={isPaused ? 'Reproducir animación' : 'Pausar animación'}
                aria-label={isPaused ? 'Reproducir' : 'Pausar'}
              >
                {isPaused ? <Play className="w-4 h-4 text-[#B89B59]" /> : <Pause className="w-4 h-4" />}
              </button>

              <button
                type="button"
                onClick={() => setReplayKey((k) => k + 1)}
                className="p-1.5 rounded hover:bg-[#E8E3DE]/10 text-[#E8E3DE]/70 hover:text-[#B89B59] cursor-pointer"
                title="Repetir desde el inicio"
                aria-label="Repetir animación"
              >
                <RotateCcw className="w-4 h-4" />
              </button>

              <button
                type="button"
                onClick={() => setZoom((z) => (z >= 1.5 ? 1 : +(z + 0.25).toFixed(2)))}
                className="p-1.5 rounded hover:bg-[#E8E3DE]/10 text-[#E8E3DE]/70 hover:text-[#B89B59] cursor-pointer"
                title={`Zoom (${Math.round(zoom * 100)}%)`}
                aria-label="Alternar zoom"
              >
                {zoom > 1 ? <ZoomOut className="w-4 h-4 text-[#B89B59]" /> : <ZoomIn className="w-4 h-4" />}
              </button>

              <button
                type="button"
                onClick={onClose}
                className="p-1.5 rounded hover:bg-[#E8E3DE]/10 text-[#E8E3DE]/70 hover:text-[#A51D35] cursor-pointer ml-1"
                title="Volver al calendario (Esc)"
                aria-label="Cerrar escena"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
          </div>

          {/* LIENZO PROTAGONISTA DE ARTE ASCII LIMPIO (sin números ni códigos superpuestos) */}
          <div className="relative w-full h-[340px] sm:h-[460px] md:h-[520px] rounded-lg overflow-hidden border border-[#E8E3DE]/10 bg-[#050508]">
            <CanvasAsciiRenderer
              day={scene.day}
              replayToken={replayKey}
              quality={quality}
              isPaused={isPaused}
              zoom={zoom}
              hideSecretOverlay={true}
              className="w-full h-full"
            />
          </div>

          {/* Frase romántica revelada automáticamente con transición suave */}
          <motion.div
            key={`quote-${scene.day}-${replayKey}`}
            initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{
              duration: shouldReduceMotion ? 0 : 0.65,
              delay: shouldReduceMotion ? 0 : 0.22,
              ease: 'easeOut',
            }}
            className="mt-6 mb-2 text-center max-w-3xl mx-auto space-y-2.5 px-2"
          >
            <blockquote className="font-serif italic text-lg sm:text-2xl text-[#D4BE8A] leading-relaxed">
              {scene.romanticQuote}
            </blockquote>
            <p className="font-sans text-xs sm:text-sm text-[#E8E3DE]/60 font-light leading-relaxed">
              {scene.narrative}
            </p>
          </motion.div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};
