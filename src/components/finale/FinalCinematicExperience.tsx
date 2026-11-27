import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion';
import { X, Sparkles, RotateCcw } from 'lucide-react';
import { MASTER_CONFIG } from '../../configuration/masterConfig';
import { CanvasAsciiRenderer } from '../../ascii-engine/renderers/CanvasAsciiRenderer';

interface FinalCinematicExperienceProps {
  isOpen: boolean;
  onClose: () => void;
}

const MEMORY_ECHOES = [
  'ACTO I · TOKYO GHOUL: «Me tomaría todos los cafés de Anteiku si fueras tú quien estuviera enfrente.»',
  'ACTO II · LOS JUEGOS DEL HAMBRE: «Te voy a querer más que el fuego a las brasas.»',
  'ACTO III · DIVERGENTE: «Una elección puede transformarte. La mía volvería a ser estar contigo.»',
  'ACTO IV · CARRETERA Y MOTOR: «Podría tener el BMW de mis sueños, pero el asiento del copiloto seguiría siendo tuyo.»',
  'ACTO V · CHAINSAW MAN: «“Muéstrame tus sueños”, le dijo Pochita a Denji.»',
  'ACTO VI · DEATH NOTE: «No necesito escribir nuestro futuro en ningún cuaderno. Prefiero vivirlo contigo.»',
  'ACTO VII · SIEMPRE TÚ: «¿Real o no real? Real.»',
];

export const FinalCinematicExperience: React.FC<FinalCinematicExperienceProps> = ({
  isOpen,
  onClose,
}) => {
  const shouldReduceMotion = useReducedMotion();
  const [stage, setStage] = useState<'memories' | 'letter'>('memories');
  const [memoryIndex, setMemoryIndex] = useState(0);

  useEffect(() => {
    if (!isOpen) return;
    if (shouldReduceMotion) {
      setStage('letter');
      return;
    }

    setStage('memories');
    setMemoryIndex(0);

    const memInterval = setInterval(() => {
      setMemoryIndex((prev) => {
        if (prev >= MEMORY_ECHOES.length - 1) {
          clearInterval(memInterval);
          setTimeout(() => setStage('letter'), 750);
          return prev;
        }
        return prev + 1;
      });
    }, 850);

    return () => clearInterval(memInterval);
  }, [isOpen, shouldReduceMotion]);

  if (!isOpen) return null;

  const letter = MASTER_CONFIG.FINAL_ROMANTIC_LETTER;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-[80] bg-[#07070A] text-[#E8E3DE] overflow-y-auto flex flex-col items-center justify-center p-4 sm:p-8"
        role="dialog"
        aria-modal="true"
        aria-label="Carta final para Yaiza"
      >
        {/* Escena final en el fondo */}
        <div className="fixed inset-0 opacity-45 pointer-events-none">
          <CanvasAsciiRenderer
            day={24}
            quality="medium"
            hideSecretOverlay={true}
            className="w-full h-full"
          />
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(7,7,10,0.45)_0%,rgba(7,7,10,0.95)_82%)]" />
        </div>

        {/* Controles superiores */}
        <div className="fixed top-4 right-4 z-30 flex items-center space-x-2">
          {stage === 'memories' && (
            <button
              type="button"
              onClick={() => setStage('letter')}
              className="px-3 py-1.5 rounded-full bg-[#0D0B10]/90 border border-[#E8E3DE]/20 font-serif italic text-xs text-[#E8E3DE]/75 hover:text-[#B89B59] cursor-pointer"
            >
              Ir a la carta →
            </button>
          )}
          <button
            type="button"
            onClick={() => {
              setStage('memories');
              setMemoryIndex(0);
            }}
            className="p-2 rounded-full bg-[#0D0B10]/90 border border-[#B89B59]/35 text-[#B89B59] hover:bg-[#320D16] cursor-pointer"
            title="Volver a reproducir"
            aria-label="Volver a reproducir"
          >
            <RotateCcw className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-full bg-[#0D0B10]/90 border border-[#E8E3DE]/25 text-[#E8E3DE] hover:border-[#B89B59] cursor-pointer"
            title="Volver al calendario"
            aria-label="Cerrar carta final"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Contenido central */}
        <div className="relative z-20 w-full max-w-2xl my-auto">
          {stage === 'memories' && (
            <motion.div
              key={`stage-memories-${memoryIndex}`}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45 }}
              className="text-center space-y-5 py-12"
            >
              <span className="font-mono text-[11px] tracking-[0.28em] uppercase text-[#A51D35]/90 block">
                24 días · Para Yaiza
              </span>
              <p className="font-serif italic text-xl sm:text-2xl text-[#E8E3DE]/92 min-h-[72px] leading-relaxed">
                {MEMORY_ECHOES[memoryIndex]}
              </p>
            </motion.div>
          )}

          {stage === 'letter' && (
            <motion.div
              key="stage-letter"
              initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: shouldReduceMotion ? 0 : 0.7 }}
              className="rounded-2xl border border-[#B89B59]/40 bg-[#0D0B10]/95 p-6 sm:p-10 shadow-[0_24px_70px_rgba(0,0,0,0.85)]"
            >
              <div className="text-center pb-6 mb-6 border-b border-[#E8E3DE]/12">
                <span className="font-mono text-[10px] tracking-[0.3em] uppercase text-[#B89B59]/80 block mb-2">
                  24 de diciembre · Para Yaiza
                </span>
                <h2 className="font-serif text-2xl sm:text-4xl text-[#D4BE8A] tracking-wide">
                  «{MASTER_CONFIG.SECRET_MESSAGE_FORMATTED}»
                </h2>
              </div>

              <pre className="font-mono text-[9px] leading-[1.15] text-[#A51D35]/80 text-center mb-6 select-none">
                {'    \\  |  /    \n'}
                {'   ── ✦ ──   \n'}
                {'       │       '}
              </pre>

              <div className="space-y-4 font-serif text-base sm:text-lg text-[#E8E3DE]/90 leading-relaxed">
                <p className="text-[#D4BE8A] font-semibold text-xl">{letter.salutation}</p>
                {letter.paragraphs.map((p, idx) => (
                  <p key={idx} className={p === 'Real.' ? 'italic text-[#D4BE8A] text-xl' : undefined}>
                    {p}
                  </p>
                ))}
                <div className="pt-5 border-t border-[#E8E3DE]/12 mt-6 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <p className="text-[#D4BE8A] text-xl">{letter.closing}</p>
                    <p className="italic text-[#A51D35] text-lg mt-0.5">{letter.signature}</p>
                  </div>

                  <button
                    type="button"
                    onClick={onClose}
                    className="px-5 py-2.5 rounded-lg bg-[#320D16] hover:bg-[#4D1422] border border-[#B89B59]/45 font-mono text-xs text-[#E8E3DE] tracking-wider uppercase cursor-pointer flex items-center space-x-1.5 self-start sm:self-end transition-colors"
                  >
                    <Sparkles className="w-3.5 h-3.5 text-[#B89B59]" />
                    <span>Volver al calendario</span>
                  </button>
                </div>
              </div>
            </motion.div>
          )}
        </div>
      </motion.div>
    </AnimatePresence>
  );
};
