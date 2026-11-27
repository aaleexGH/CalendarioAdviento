import React, { useEffect, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { CanvasAsciiRenderer } from '../../ascii-engine/renderers/CanvasAsciiRenderer';
import { MASTER_CONFIG } from '../../configuration/masterConfig';

interface IntroLoaderProps {
  onComplete: () => void;
}

export const IntroLoader: React.FC<IntroLoaderProps> = ({ onComplete }) => {
  const shouldReduceMotion = useReducedMotion();
  const [phase, setPhase] = useState<'dark' | 'bloom' | 'dedication' | 'ready'>('dark');

  useEffect(() => {
    if (shouldReduceMotion) {
      setPhase('ready');
      return;
    }
    const t1 = setTimeout(() => setPhase('bloom'), 180);
    const t2 = setTimeout(() => setPhase('dedication'), 950);
    const t3 = setTimeout(() => setPhase('ready'), 1650);

    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
      clearTimeout(t3);
    };
  }, [shouldReduceMotion]);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Preludio: Para Yaiza. 24 días, 24 secretos, un único destino."
      className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-[#09090D] overflow-hidden select-none px-4"
    >
      <button
        type="button"
        onClick={onComplete}
        className="fixed top-6 right-6 z-30 font-serif italic text-xs sm:text-sm text-[#E6E1DC]/55 hover:text-[#B89B59] border-b border-transparent hover:border-[#B89B59]/50 pb-0.5 transition-all cursor-pointer"
      >
        Saltar preludio →
      </button>

      {/* Floración en calidad Media para arranque instantáneo y 60 FPS fluidos */}
      <motion.div
        initial={{ opacity: 0, scale: 0.96 }}
        animate={{ opacity: phase === 'dark' ? 0 : 1, scale: 1 }}
        transition={{ duration: 0.75, ease: 'easeOut' }}
        className="relative w-full max-w-3xl h-[260px] sm:h-[340px] pointer-events-none"
      >
        <CanvasAsciiRenderer
          sceneKey="demo-lycoris"
          quality="medium"
          hideSecretOverlay={true}
          className="w-full h-full"
        />
        <div
          className="absolute inset-0"
          style={{
            background:
              'radial-gradient(ellipse at center, transparent 48%, rgba(9, 9, 13, 0.85) 82%, #09090D 100%)',
          }}
        />
      </motion.div>

      <div className="relative z-20 mt-4 flex flex-col items-center text-center min-h-[140px]">
        <motion.h1
          initial={{ opacity: 0, y: 10 }}
          animate={{
            opacity: phase === 'dedication' || phase === 'ready' ? 1 : 0,
            y: phase === 'dedication' || phase === 'ready' ? 0 : 10,
          }}
          transition={{ duration: 0.7, ease: 'easeOut' }}
          className="font-serif text-3xl sm:text-5xl md:text-6xl font-light tracking-[0.14em] text-[#E6E1DC]"
        >
          {MASTER_CONFIG.DEDICATION}
        </motion.h1>

        <motion.p
          initial={{ opacity: 0, y: 8 }}
          animate={{
            opacity: phase === 'ready' ? 1 : 0,
            y: phase === 'ready' ? 0 : 8,
          }}
          transition={{ duration: 0.7, delay: 0.1, ease: 'easeOut' }}
          className="font-serif italic text-base sm:text-xl text-[#B89B59] mt-2.5 tracking-wide"
        >
          {MASTER_CONFIG.PROJECT_TITLE}
        </motion.p>

        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: phase === 'ready' ? 1 : 0 }}
          transition={{ duration: 0.5, delay: 0.2 }}
          className="mt-7"
        >
          <button
            type="button"
            onClick={onComplete}
            className="px-7 py-2.5 rounded-full bg-[#110E14] hover:bg-[#48101D]/80 border border-[#B89B59]/55 text-[#E6E1DC] font-serif text-sm sm:text-base tracking-[0.18em] uppercase transition-colors cursor-pointer"
          >
            Comenzar la historia
          </button>
        </motion.div>
      </div>
    </div>
  );
};
