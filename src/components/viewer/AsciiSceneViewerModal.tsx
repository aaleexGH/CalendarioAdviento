import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  X,
  Play,
  Pause,
  RotateCcw,
  ZoomIn,
  ZoomOut,
  BookOpen,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Eye,
  KeyRound,
} from 'lucide-react';
import { DaySceneDefinition } from '../../scenes/scenesCatalog';
import { CanvasAsciiRenderer } from '../../ascii-engine/renderers/CanvasAsciiRenderer';
import { QualityPreset } from '../../configuration/masterConfig';
import { validatePuzzleInput, decimalToBinary8, decimalToHex } from '../../puzzles/puzzleEngine';
import { soundscape } from '../../utilities/soundscape';

interface AsciiSceneViewerModalProps {
  scene: DaySceneDefinition | null;
  isSolved: boolean;
  quality: QualityPreset;
  onClose: () => void;
  onSolveDay: (day: number) => void;
  onOpenGuide: () => void;
  onNavigateDay: (direction: 'prev' | 'next') => void;
  hasPrev: boolean;
  hasNext: boolean;
}

export const AsciiSceneViewerModal: React.FC<AsciiSceneViewerModalProps> = ({
  scene,
  isSolved,
  quality,
  onClose,
  onSolveDay,
  onOpenGuide,
  onNavigateDay,
  hasPrev,
  hasNext,
}) => {
  const [isPaused, setIsPaused] = useState(false);
  const [zoom, setZoom] = useState(1);
  const [replayKey, setReplayKey] = useState(0);
  const [activeHotspots, setActiveHotspots] = useState<string[]>([]);
  const [answerInput, setAnswerInput] = useState('');
  const [feedback, setFeedback] = useState<{ isValid: boolean; text: string } | null>(null);
  const [unlockedHintLevel, setUnlockedHintLevel] = useState<0 | 1 | 2 | 3>(0);

  useEffect(() => {
    if (!scene) return;
    setIsPaused(false);
    setZoom(1);
    setActiveHotspots([]);
    setAnswerInput(isSolved ? scene.letter : '');
    setFeedback(
      isSolved
        ? {
            isValid: true,
            text: `Letra «${scene.letter}» revelada · ASCII ${scene.asciiDecimal} (${decimalToHex(
              scene.asciiDecimal
            )} / ${decimalToBinary8(scene.asciiDecimal)})`,
          }
        : null
    );
    setUnlockedHintLevel(0);
  }, [scene, isSolved]);

  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (!scene) return;
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [scene, onClose]);

  if (!scene) return null;

  const handleToggleHotspot = (id: string) => {
    setActiveHotspots((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleVerifySubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const res = validatePuzzleInput(answerInput, scene.asciiDecimal, scene.letter);
    setFeedback({ isValid: res.isValid, text: res.reason });
    if (res.isValid) {
      soundscape.playPuzzleSolved();
      onSolveDay(scene.day);
    }
  };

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
          className="fixed inset-0 bg-[#09090D]/95"
          onClick={onClose}
        />

        {/* Viñeta de cine a pantalla amplia donde la ilustración ASCII es la absoluta protagonista */}
        <motion.div
          initial={{ opacity: 0, scale: 0.96, y: 14 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.97, y: 10 }}
          transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
          className="relative z-10 w-full max-w-6xl max-h-[95vh] overflow-y-auto rounded-xl border border-[#48101D] bg-[#141217] p-4 sm:p-6 shadow-[0_30px_90px_rgba(0,0,0,0.98)] text-[#E8E3DE]"
        >
          {/* Cabecera minimalista de capítulo y controles discretos */}
          <div className="flex flex-wrap items-center justify-between gap-2 pb-3 mb-3 border-b border-[#48101D]/60">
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

              <span className="font-serif italic text-xs sm:text-sm text-[#B89B59]">
                Día {String(scene.day).padStart(2, '0')} · {scene.themeLabel}
              </span>
              <span className="text-[#48101D]">|</span>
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
                className="p-1.5 rounded hover:bg-[#E8E3DE]/10 text-[#E8E3DE]/75 hover:text-[#B89B59] cursor-pointer"
                title={isPaused ? 'Reproducir animación' : 'Pausar animación'}
                aria-label={isPaused ? 'Reproducir' : 'Pausar'}
              >
                {isPaused ? <Play className="w-4 h-4 text-[#B89B59]" /> : <Pause className="w-4 h-4" />}
              </button>

              <button
                type="button"
                onClick={() => setReplayKey((k) => k + 1)}
                className="p-1.5 rounded hover:bg-[#E8E3DE]/10 text-[#E8E3DE]/75 hover:text-[#B89B59] cursor-pointer"
                title="Repetir desde el inicio"
                aria-label="Repetir animación"
              >
                <RotateCcw className="w-4 h-4" />
              </button>

              <button
                type="button"
                onClick={() =>
                  setActiveHotspots(
                    activeHotspots.length === scene.hotspots.length
                      ? []
                      : scene.hotspots.map((h) => h.id)
                  )
                }
                className={`px-2.5 py-1 rounded text-xs font-serif italic flex items-center space-x-1 border transition-colors cursor-pointer ${
                  activeHotspots.length > 0
                    ? 'bg-[#48101D] border-[#B89B59] text-[#B89B59]'
                    : 'bg-transparent border-[#48101D] text-[#E8E3DE]/75 hover:border-[#B89B59]/60'
                }`}
                title="Resaltar la ubicación del código secreto dentro del dibujo"
              >
                <Eye className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Revelar rastro</span>
              </button>

              <button
                type="button"
                onClick={() => setZoom((z) => (z >= 1.5 ? 1 : +(z + 0.25).toFixed(2)))}
                className="p-1.5 rounded hover:bg-[#E8E3DE]/10 text-[#E8E3DE]/75 hover:text-[#B89B59] cursor-pointer"
                title={`Zoom (${Math.round(zoom * 100)}%)`}
                aria-label="Alternar zoom"
              >
                {zoom > 1 ? <ZoomOut className="w-4 h-4 text-[#B89B59]" /> : <ZoomIn className="w-4 h-4" />}
              </button>

              <button
                type="button"
                onClick={onClose}
                className="p-1.5 rounded hover:bg-[#E8E3DE]/10 text-[#E8E3DE]/75 hover:text-[#A51D35] cursor-pointer ml-1"
                title="Volver al mosaico (Esc)"
                aria-label="Cerrar escena"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
          </div>

          {/* LIENZO PROTAGONISTA DE ARTE ASCII (Máximo protagonismo sobre negro abisal) */}
          <div className="relative w-full h-[340px] sm:h-[460px] md:h-[520px] rounded-lg overflow-hidden border border-[#48101D]/80 bg-[#050508]">
            <CanvasAsciiRenderer
              day={scene.day}
              replayToken={replayKey}
              quality={quality}
              isPaused={isPaused}
              zoom={zoom}
              hotspots={scene.hotspots}
              activeHotspotIds={activeHotspots}
              onToggleHotspot={handleToggleHotspot}
              revealAllSecrets={isSolved || unlockedHintLevel >= 2}
              className="w-full h-full"
            />
          </div>

          {/* Frase Romántica y Narrativa Editorial */}
          <div className="my-5 text-center max-w-3xl mx-auto space-y-2">
            <blockquote className="font-serif italic text-lg sm:text-2xl text-[#B89B59] leading-relaxed">
              {scene.romanticQuote}
            </blockquote>
            <p className="font-sans text-xs sm:text-sm text-[#E8E3DE]/75 font-light leading-relaxed">
              {scene.narrative}
            </p>
          </div>

          {/* SECCIÓN DISCRETA DE RESOLUCIÓN DEL ENIGMA CRIPTOGRÁFICO */}
          <div className="pt-4 border-t border-[#48101D]/60 flex flex-col gap-3">
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-2.5">
              <form onSubmit={handleVerifySubmit} className="flex-1 flex items-center gap-2">
                <div className="relative flex-1">
                  <KeyRound className="w-3.5 h-3.5 text-[#B89B59] absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={answerInput}
                    onChange={(e) => setAnswerInput(e.target.value)}
                    placeholder="Introduce la letra o el código ASCII descubierto en el dibujo..."
                    aria-label="Respuesta del código secreto"
                    className="w-full pl-9 pr-3 py-2 rounded-lg bg-[#09090D] border border-[#48101D] focus:border-[#B89B59] font-mono text-xs sm:text-sm text-[#E8E3DE] placeholder-[#E8E3DE]/35 focus:outline-none"
                  />
                </div>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-lg bg-[#A51D35] hover:bg-[#B9253F] border border-[#B89B59]/50 text-[#E8E3DE] font-serif text-xs sm:text-sm tracking-wider uppercase transition-colors cursor-pointer shrink-0"
                >
                  Descifrar
                </button>
              </form>

              {/* Pistas progresivas y acceso al Códice ASCII */}
              <div className="flex items-center justify-between sm:justify-end gap-1.5">
                {[1, 2, 3].map((lvl) => (
                  <button
                    key={lvl}
                    type="button"
                    onClick={() => setUnlockedHintLevel(lvl as 1 | 2 | 3)}
                    className={`px-2.5 py-1.5 rounded text-xs font-serif italic transition-colors cursor-pointer border ${
                      unlockedHintLevel >= lvl
                        ? 'bg-[#48101D] border-[#B89B59] text-[#B89B59]'
                        : 'bg-[#09090D] border-[#48101D] text-[#E8E3DE]/65 hover:border-[#B89B59]/50'
                    }`}
                  >
                    Pista {lvl}
                  </button>
                ))}

                <button
                  type="button"
                  onClick={onOpenGuide}
                  className="px-2.5 py-1.5 rounded bg-[#09090D] hover:bg-[#48101D] border border-[#B89B59]/40 text-xs font-serif italic text-[#B89B59] flex items-center space-x-1 cursor-pointer"
                >
                  <BookOpen className="w-3.5 h-3.5" />
                  <span>Tabla ASCII</span>
                </button>
              </div>
            </div>

            {feedback && (
              <div
                role="status"
                className={`px-3.5 py-2 rounded-lg border font-mono text-xs flex items-center space-x-2 ${
                  feedback.isValid
                    ? 'bg-[#09090D] border-[#B89B59] text-[#B89B59]'
                    : 'bg-[#48101D]/40 border-[#A51D35] text-[#E8E3DE]'
                }`}
              >
                {feedback.isValid && <CheckCircle2 className="w-4 h-4 shrink-0 text-[#B89B59]" />}
                <span>{feedback.text}</span>
              </div>
            )}

            {unlockedHintLevel > 0 && (
              <div className="space-y-1.5 text-xs font-serif italic text-[#E8E3DE]/85 bg-[#09090D] p-3 rounded-lg border border-[#48101D]">
                {scene.hints.slice(0, unlockedHintLevel).map((h, i) => (
                  <p key={i}>{h}</p>
                ))}
              </div>
            )}
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};
