import React from 'react';
import { Sparkles } from 'lucide-react';
import { MASTER_CONFIG } from '../../configuration/masterConfig';

interface SecretMessageRegisterProps {
  discoveredDays: number[];
  isDayUnlocked: (day: number) => boolean;
  onSelectDay: (day: number) => void;
  onLaunchFinale: () => void;
}

const CHAPTER_GROUPS: number[][] = [
  [1, 2, 3, 4, 5, 6],
  [7, 8, 9, 10, 11, 12],
  [13, 14, 15, 16, 17, 18],
  [19, 20, 21, 22, 23, 24],
];

export const SecretMessageRegister: React.FC<SecretMessageRegisterProps> = React.memo(
  ({ discoveredDays, isDayUnlocked, onSelectDay, onLaunchFinale }) => {
    const discoveredCount = discoveredDays.length;
    const canOpenFinale = discoveredCount === MASTER_CONFIG.TOTAL_DAYS && isDayUnlocked(24);

    return (
      <section
        aria-label="Progreso de los 24 días descubiertos"
        className="w-full max-w-5xl mx-auto px-4 sm:px-6 mb-12 relative z-10"
      >
        <div className="border-y border-[#E8E3DE]/10 bg-[#0D0B10]/75 py-4 px-3 sm:px-6">
          <div className="flex flex-wrap items-center justify-center gap-x-5 gap-y-2.5">
            {CHAPTER_GROUPS.map((group, gIdx) => (
              <div key={gIdx} className="inline-flex items-center space-x-1.5">
                {group.map((dayNum) => {
                  const isDiscovered = discoveredDays.includes(dayNum);
                  const unlocked = isDayUnlocked(dayNum);

                  return (
                    <button
                      key={dayNum}
                      type="button"
                      onClick={() => onSelectDay(dayNum)}
                      className={`group flex flex-col items-center px-1.5 py-0.5 border-b transition-colors cursor-pointer ${
                        isDiscovered
                          ? 'border-[#B89B59]/75 text-[#B89B59]'
                          : unlocked
                          ? 'border-[#A51D35]/60 text-[#E8E3DE]/55 hover:border-[#B89B59]/70 hover:text-[#E8E3DE]'
                          : 'border-[#E8E3DE]/12 text-[#E8E3DE]/25'
                      }`}
                      title={`Día ${dayNum} · ${
                        isDiscovered ? 'Descubierto' : unlocked ? 'Disponible' : 'Próximamente'
                      }`}
                      aria-label={`Ir al día ${dayNum}`}
                    >
                      <span className="font-mono text-[10px] leading-none mb-1">
                        {isDiscovered ? '✦' : '·'}
                      </span>
                      <span className="font-mono text-[9px] text-[#E8E3DE]/40 group-hover:text-[#B89B59]">
                        {String(dayNum).padStart(2, '0')}
                      </span>
                    </button>
                  );
                })}
              </div>
            ))}
          </div>

          <div className="mt-3.5 flex flex-col sm:flex-row items-center justify-between gap-2.5 text-xs font-serif italic text-[#E8E3DE]/60">
            <span>
              {canOpenFinale
                ? `«${MASTER_CONFIG.SECRET_MESSAGE_FORMATTED}»`
                : `${discoveredCount} de ${MASTER_CONFIG.TOTAL_DAYS} días descubiertos`}
            </span>

            {canOpenFinale && (
              <button
                type="button"
                onClick={onLaunchFinale}
                className="px-4 py-1.5 rounded-full bg-[#320D16] hover:bg-[#4D1422] border border-[#B89B59]/50 text-[#E8E3DE]/92 font-serif not-italic text-xs tracking-[0.15em] uppercase cursor-pointer flex items-center space-x-1.5 transition-colors"
              >
                <Sparkles className="w-3.5 h-3.5 text-[#B89B59]" />
                <span>Abrir la carta final</span>
              </button>
            )}
          </div>
        </div>
      </section>
    );
  }
);
