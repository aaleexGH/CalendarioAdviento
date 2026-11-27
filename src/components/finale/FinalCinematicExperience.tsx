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
  'ACTO I // MOTOR Y CARRETERA: «Contigo, una carretera sin final es mi lugar favorito.»',
  'ACTO II // DEATH NOTE: «Si hubiera un libro donde escribir destinos, llevaría tu nombre.»',
  'ACTO III // CHAINSAW MAN: «Eres la chispa cálida que arranca mis mejores días.»',
  'ACTO IV // DIVERGENTE: «En cualquier universo distinto volvería a elegirte.»',
  'ACTO V // ARENA Y SINSAJO: «En cualquier arena elegiría estar siempre a tu lado.»',
  'ACTO VI // TOKYO GHOUL: «Incluso en la noche más oscura, mirarte seguiría siendo mi refugio.»',
  'ACTO VII // SIEMPRE TÚ: «Yaiza, yo te elegiría siempre.»',
];

const SCRAMBLE_GLYPHS = '01#*+%@/:;-_><[]{}ABCDEF';

export const FinalCinematicExperience: React.FC<FinalCinematicExperienceProps> = ({
  isOpen,
  onClose,
}) => {
  const shouldReduceMotion = useReducedMotion();
  const [stage, setStage] = useState<'memories' | 'reconstruction' | 'letter'>('memories');
  const [memoryIndex, setMemoryIndex] = useState(0);
  const [reconstructedCount, setReconstructedCount] = useState(0);

  const targetFormatted = MASTER_CONFIG.SECRET_MESSAGE_FORMATTED;

  useEffect(() => {
    if (!isOpen) return;
    if (shouldReduceMotion) {
      setStage('letter');
      setReconstructedCount(targetFormatted.length);
      return;
    }

    setStage('memories');
    setMemoryIndex(0);
    setReconstructedCount(0);

    const memInterval = setInterval(() => {
      setMemoryIndex((prev) => {
        if (prev >= MEMORY_ECHOES.length - 1) {
          clearInterval(memInterval);
          setStage('reconstruction');
          return prev;
        }
        return prev + 1;
      });
    }, 850);

    return () => clearInterval(memInterval);
  }, [isOpen, shouldReduceMotion, targetFormatted.length]);

  useEffect(() => {
    if (!isOpen || stage !== 'reconstruction') return;

    const recInterval = setInterval(() => {
      setReconstructedCount((prev) => {
        if (prev >= targetFormatted.length) {
          clearInterval(recInterval);
          setTimeout(() => setStage('letter'), 900);
          return prev;
        }
        return prev + 1;
      });
    }, 60);

    return () => clearInterval(recInterval);
  }, [isOpen, stage, targetFormatted.length]);

  if (!isOpen) return null;

  const renderReconstructedMessage = () => {
    return targetFormatted
      .split('')
      .map((ch, idx) => {
        if (idx < reconstructedCount) return ch;
        if (ch === ' ') return ' ';
        return SCRAMBLE_GLYPHS[(idx + reconstructedCount) % SCRAMBLE_GLYPHS.length];
      })
      .join('');
  };

  const letter = MASTER_CONFIG.FINAL_ROMANTIC_LETTER;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-[80] bg-[#09090D] text-[#E8E3DE] overflow-y-auto flex flex-col items-center justify-center p-4 sm:p-8"
        role="dialog"
        aria-modal="true"
        aria-label="Secuencia cinematográfica final y carta para Yaiza"
      >
        {/* Gran síntesis secuencial de los 7 universos en el fondo */}
        <div className="fixed inset-0 opacity-50 pointer-events-none">
          <CanvasAsciiRenderer
            day={24}
            quality="medium"
            hideSecretOverlay={true}
            className="w-full h-full"
          />
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(9,9,13,0.38)_0%,rgba(9,9,13,0.92)_82%)]" />
        </div>

        {/* Controles superiores */}
        <div className="fixed top-4 right-4 z-30 flex items-center space-x-2">
          <button
            type="button"
            onClick={() => {
              setStage('memories');
              setMemoryIndex(0);
              setReconstructedCount(0);
            }}
            className="p-2 rounded-full bg-[#141217]/90 border border-[#B89B59]/40 text-[#B89B59] hover:bg-[#48101D] cursor-pointer"
            title="Repetir secuencia cinematográfica"
          >
            <RotateCcw className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-full bg-[#141217]/90 border border-[#E8E3DE]/30 text-[#E8E3DE] hover:border-[#B89B59] cursor-pointer"
            title="Volver al calendario"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Contenido central según la fase cinematográfica */}
        <div className="relative z-20 w-full max-w-2xl my-auto">
          {stage === 'memories' && (
            <motion.div
              key="stage-memories"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              className="text-center space-y-6 py-12"
            >
              <span className="font-mono text-xs tracking-[0.3em] uppercase text-[#A51D35] block">
                [ SÍNTESIS DE 24 SECRETOS · 7 UNIVERSOS ]
              </span>
              <p className="font-serif italic text-xl sm:text-2xl text-[#E8E3DE] min-h-[64px]">
                {MEMORY_ECHOES[memoryIndex]}
              </p>
              <div className="font-mono text-xs text-[#B89B59] tracking-[0.35em]">
                {MASTER_CONFIG.SECRET_MESSAGE_RAW.slice(0, Math.min(24, (memoryIndex + 1) * 4))}
              </div>
            </motion.div>
          )}

          {stage === 'reconstruction' && (
            <motion.div
              key="stage-reconstruction"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="text-center space-y-6 py-12"
            >
              <span className="font-mono text-xs tracking-[0.35em] uppercase text-[#B89B59] block">
                ✦ 24 DÍAS · 24 SECRETOS · UN ÚNICO DESTINO ✦
              </span>
              <h2 className="font-serif text-3xl sm:text-5xl text-[#E8E3DE] tracking-wide">
                {renderReconstructedMessage()}
              </h2>
            </motion.div>
          )}

          {stage === 'letter' && (
            <motion.div
              key="stage-letter"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8 }}
              className="rounded-2xl border border-[#B89B59]/65 bg-[#141217]/95 p-6 sm:p-10 shadow-[0_0_50px_rgba(165,29,53,0.3)]"
            >
              <div className="text-center pb-6 mb-6 border-b border-[#B89B59]/30">
                <span className="font-mono text-[10px] tracking-[0.35em] uppercase text-[#B89B59] block mb-2">
                  [ MENSAJE SECRETO COMPLETADO · 24/24 ]
                </span>
                <h2 className="font-serif text-2xl sm:text-4xl text-[#B89B59] tracking-wide">
                  «{MASTER_CONFIG.SECRET_MESSAGE_FORMATTED}»
                </h2>
              </div>

              <pre className="font-mono text-[9px] leading-[1.15] text-[#A51D35] text-center mb-6 select-none">
                {'    \\  \\  |  /  /    \n'}
                {'     *##▓▓█▓▓##*     \n'}
                {'         ▐█▌         '}
              </pre>

              <div className="space-y-4 font-serif text-base sm:text-lg text-[#E8E3DE]/95 leading-relaxed">
                <p className="text-[#B89B59] font-semibold text-xl">{letter.salutation}</p>
                {letter.paragraphs.map((p, idx) => (
                  <p key={idx}>{p}</p>
                ))}
                <div className="pt-4 border-t border-[#E8E3DE]/15 mt-6 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div>
                    <p className="text-[#B89B59] text-xl">{letter.closing}</p>
                    <p className="italic text-[#A51D35] text-lg mt-0.5">{letter.signature}</p>
                  </div>

                  <button
                    type="button"
                    onClick={onClose}
                    className="px-5 py-2.5 rounded-lg bg-[#48101D] hover:bg-[#A51D35] border border-[#B89B59]/50 font-mono text-xs text-[#E8E3DE] tracking-wider uppercase cursor-pointer flex items-center space-x-1.5 self-start sm:self-end"
                  >
                    <Sparkles className="w-3.5 h-3.5 text-[#B89B59]" />
                    <span>Volver al Mosaico</span>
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
