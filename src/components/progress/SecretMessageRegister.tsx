import React from 'react';
import { Sparkles } from 'lucide-react';
import { SCENES_CATALOG } from '../../scenes/scenesCatalog';

interface SecretMessageRegisterProps {
  solvedDays: number[];
  isDayUnlocked: (day: number) => boolean;
  onSelectDay: (day: number) => void;
  onLaunchFinale: () => void;
}

const WORD_GROUPS: { days: number[]; suffix?: string }[] = [
  { days: [1, 2, 3, 4, 5], suffix: ',' },
  { days: [6, 7] },
  { days: [8, 9] },
  { days: [10, 11, 12, 13, 14, 15, 16, 17] },
  { days: [18, 19, 20, 21, 22, 23, 24], suffix: '.' },
];

export const SecretMessageRegister: React.FC<SecretMessageRegisterProps> = React.memo(
  ({ solvedDays, isDayUnlocked, onSelectDay, onLaunchFinale }) => {
    const solvedCount = solvedDays.length;
    const allSolved = solvedCount === 24;

    return (
      <section
        aria-label="Hilo criptográfico de 24 letras"
        className="w-full max-w-5xl mx-auto px-4 sm:px-6 mb-12 relative z-10"
      >
        <div className="border-y border-[#E8E3DE]/10 bg-[#0D0B10]/75 py-4 px-3 sm:px-6">
          <div className="flex flex-wrap items-baseline justify-center gap-x-5 gap-y-3">
            {WORD_GROUPS.map((group, gIdx) => (
              <div key={gIdx} className="inline-flex items-baseline space-x-1 sm:space-x-1.5">
                {group.days.map((dayNum) => {
                  const scene = SCENES_CATALOG.find((s) => s.day === dayNum)!;
                  const isSolved = solvedDays.includes(dayNum);
                  const unlocked = isDayUnlocked(dayNum);

                  return (
                    <button
                      key={dayNum}
                      type="button"
                      onClick={() => onSelectDay(dayNum)}
                      className={`group relative flex flex-col items-center px-1 sm:px-1.5 py-0.5 border-b transition-colors cursor-pointer ${
                        isSolved
                          ? 'border-[#B89B59] text-[#B89B59]'
                          : unlocked
                          ? 'border-[#A51D35]/70 hover:border-[#B89B59] text-[#E8E3DE]/50'
                          : 'border-[#E8E3DE]/15 text-[#E8E3DE]/25'
                      }`}
                      title={
                        isSolved
                          ? `Día ${dayNum}: Letra ${scene.letter} (ASCII ${scene.asciiDecimal})`
                          : `Día ${dayNum}`
                      }
                      aria-label={
                        isSolved
                          ? `Día ${dayNum} resuelto: letra ${scene.letter}`
                          : `Día ${dayNum} pendiente`
                      }
                    >
                      <span className="font-serif text-base sm:text-xl leading-none tracking-wider">
                        {isSolved ? scene.letter : '·'}
                      </span>
                      <span className="font-mono text-[8px] opacity-45 mt-1 leading-none">
                        {String(dayNum).padStart(2, '0')}
                      </span>
                    </button>
                  );
                })}

                {group.suffix && (
                  <span className="font-serif text-lg sm:text-xl text-[#B89B59]/80">
                    {group.suffix}
                  </span>
                )}
              </div>
            ))}
          </div>

          <div className="mt-3 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs font-serif italic text-[#E8E3DE]/65">
            <span>
              {allSolved
                ? '«Yaiza, yo te elegiría siempre.»'
                : `${solvedCount} de 24 secretos revelados`}
            </span>

            {allSolved && (
              <button
                type="button"
                onClick={onLaunchFinale}
                className="px-4 py-1.5 rounded-full bg-[#320D16] hover:bg-[#4D1422] border border-[#B89B59]/50 text-[#E8E3DE]/92 font-serif not-italic text-xs tracking-[0.15em] uppercase cursor-pointer flex items-center space-x-1.5 transition-colors"
              >
                <Sparkles className="w-3.5 h-3.5 text-[#B89B59]" />
                <span>Abrir el último destino y carta</span>
              </button>
            )}
          </div>
        </div>
      </section>
    );
  }
);
