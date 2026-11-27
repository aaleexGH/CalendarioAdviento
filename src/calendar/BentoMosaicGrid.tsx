import React from 'react';
import { SCENES_CATALOG, DaySceneDefinition } from '../scenes/scenesCatalog';
import { MosaicTile, TileStatus } from './MosaicTile';

interface BentoMosaicGridProps {
  openedDays: number[];
  solvedDays: number[];
  isDayUnlocked: (day: number) => boolean;
  onOpenScene: (scene: DaySceneDefinition) => void;
  onLockedClick: (scene: DaySceneDefinition) => void;
}

const ACTS = [
  {
    roman: 'Ⅰ',
    actNumber: 'Acto I',
    title: 'Sombras y Comienzo',
    subtitle: 'Días 01 — 06 · Lluvia, destinos cruzados y el primer latido',
    days: [1, 2, 3, 4, 5, 6],
  },
  {
    roman: 'Ⅱ',
    actNumber: 'Acto II',
    title: 'Refugio y Elección',
    subtitle: 'Días 07 — 12 · Calma entre tormentas, carreteras y verdades',
    days: [7, 8, 9, 10, 11, 12],
  },
  {
    roman: 'Ⅲ',
    actNumber: 'Acto III',
    title: 'Pulso y Promesa',
    subtitle: 'Días 13 — 18 · Horas decisivas, horizonte y llamas encendidas',
    days: [13, 14, 15, 16, 17, 18],
  },
  {
    roman: 'Ⅳ',
    actNumber: 'Acto IV',
    title: 'Siempre Tú',
    subtitle: 'Días 19 — 24 · Flores en la tormenta y nuestro único destino',
    days: [19, 20, 21, 22, 23, 24],
  },
];

/**
 * Mosaico editorial semirregular en 4 actos:
 * - Móvil/Tablet (grid-cols-4): cero huecos huérfanos.
 * - Escritorio (lg:grid-cols-6): Día 2 compacto (1×1) y Día 24 panorámico protagonista (4×2).
 */
const EXPLICIT_GRID_CLASSES: Record<number, string> = {
  // ACTO I
  1: 'col-span-4 lg:col-[1/span_2] lg:row-[1/span_2] min-h-[220px] lg:min-h-[296px]',
  2: 'col-span-2 lg:col-[3/span_1] lg:row-[1/span_1] min-h-[135px] lg:min-h-[140px]',
  3: 'col-span-2 lg:col-[4/span_2] lg:row-[1/span_1] min-h-[135px] lg:min-h-[140px]',
  4: 'col-span-2 lg:col-[6/span_1] lg:row-[1/span_2] min-h-[150px] lg:min-h-[296px]',
  5: 'col-span-2 lg:col-[3/span_2] lg:row-[2/span_1] min-h-[150px] lg:min-h-[140px]',
  6: 'col-span-4 lg:col-[5/span_1] lg:row-[2/span_1] min-h-[135px] lg:min-h-[140px]',

  // ACTO II
  7: 'col-span-4 lg:col-[1/span_2] lg:row-[1/span_2] min-h-[220px] lg:min-h-[296px]',
  8: 'col-span-2 lg:col-[3/span_1] lg:row-[1/span_1] min-h-[140px] lg:min-h-[140px]',
  9: 'col-span-2 lg:col-[4/span_1] lg:row-[1/span_2] min-h-[140px] lg:min-h-[296px]',
  10: 'col-span-4 lg:col-[5/span_2] lg:row-[1/span_1] min-h-[140px] lg:min-h-[140px]',
  11: 'col-span-2 lg:col-[3/span_1] lg:row-[2/span_1] min-h-[140px] lg:min-h-[140px]',
  12: 'col-span-2 lg:col-[5/span_2] lg:row-[2/span_1] min-h-[140px] lg:min-h-[140px]',

  // ACTO III
  13: 'col-span-2 lg:col-[1/span_1] lg:row-[1/span_1] min-h-[140px] lg:min-h-[140px]',
  14: 'col-span-2 lg:col-[2/span_2] lg:row-[1/span_2] min-h-[140px] lg:min-h-[296px]',
  15: 'col-span-4 lg:col-[4/span_2] lg:row-[1/span_1] min-h-[140px] lg:min-h-[140px]',
  16: 'col-span-2 lg:col-[6/span_1] lg:row-[1/span_2] min-h-[140px] lg:min-h-[296px]',
  17: 'col-span-2 lg:col-[1/span_1] lg:row-[2/span_1] min-h-[140px] lg:min-h-[140px]',
  18: 'col-span-4 lg:col-[4/span_2] lg:row-[2/span_1] min-h-[140px] lg:min-h-[140px]',

  // ACTO IV
  19: 'col-span-2 lg:col-[1/span_1] lg:row-[1/span_1] min-h-[140px] lg:min-h-[140px]',
  20: 'col-span-2 lg:col-[2/span_2] lg:row-[1/span_1] min-h-[140px] lg:min-h-[140px]',
  21: 'col-span-2 lg:col-[4/span_2] lg:row-[1/span_1] min-h-[140px] lg:min-h-[140px]',
  22: 'col-span-2 lg:col-[6/span_1] lg:row-[1/span_1] min-h-[140px] lg:min-h-[140px]',
  23: 'col-span-4 lg:col-[1/span_2] lg:row-[2/span_2] min-h-[200px] lg:min-h-[280px]',
  24: 'col-span-4 lg:col-[3/span_4] lg:row-[2/span_2] min-h-[240px] lg:min-h-[280px]',
};

export const BentoMosaicGrid: React.FC<BentoMosaicGridProps> = React.memo(
  ({ openedDays, solvedDays, isDayUnlocked, onOpenScene, onLockedClick }) => {
    return (
      <main
        aria-label="Calendario de Adviento en cuatro actos"
        className="w-full max-w-6xl mx-auto px-4 sm:px-6 pb-24 relative z-10 space-y-16 sm:space-y-20"
      >
        {ACTS.map((act) => (
          <section key={act.actNumber} className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-1.5 border-b border-[#E8E3DE]/10 pb-3">
              <div className="flex items-baseline space-x-3">
                <span className="font-serif text-sm text-[#A51D35]/75 select-none">
                  {act.roman}
                </span>
                <span className="font-mono text-[11px] tracking-[0.26em] uppercase text-[#A51D35]/85">
                  {act.actNumber}
                </span>
                <span className="text-[#E8E3DE]/20 select-none">·</span>
                <h2 className="font-serif text-xl sm:text-2xl text-[#E8E3DE]/92 font-light tracking-wide">
                  {act.title}
                </h2>
              </div>
              <p className="font-serif italic text-xs sm:text-sm text-[#E8E3DE]/45">
                {act.subtitle}
              </p>
            </div>

            <div className="grid grid-cols-4 lg:grid-cols-6 gap-4 sm:gap-5">
              {act.days.map((dayNum) => {
                const scene = SCENES_CATALOG.find((s) => s.day === dayNum)!;
                const unlocked = isDayUnlocked(scene.day);
                const solved = solvedDays.includes(scene.day);
                const visited = openedDays.includes(scene.day);

                let status: TileStatus = 'locked';
                if (unlocked) {
                  if (solved) status = 'completed';
                  else if (visited) status = 'opened_pending';
                  else status = 'available';
                }

                return (
                  <MosaicTile
                    key={scene.day}
                    scene={scene}
                    status={status}
                    gridPlacementClass={
                      EXPLICIT_GRID_CLASSES[scene.day] || 'col-span-2 lg:col-span-1'
                    }
                    onClick={() => {
                      if (!unlocked) {
                        onLockedClick(scene);
                      } else {
                        onOpenScene(scene);
                      }
                    }}
                  />
                );
              })}
            </div>
          </section>
        ))}
      </main>
    );
  }
);
