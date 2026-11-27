import React from 'react';
import { Lock } from 'lucide-react';
import { DaySceneDefinition } from '../scenes/scenesCatalog';

export type TileStatus = 'locked' | 'available' | 'discovered';

interface MosaicTileProps {
  scene: DaySceneDefinition;
  status: TileStatus;
  gridPlacementClass: string;
  onClick: () => void;
}

/**
 * Casilla editorial ultraligera (0 <canvas>, 0 Framer Motion).
 * Muestra número del día, estado, símbolo ASCII minimalista único y título limpio,
 * reservando el motor gráfico HD WebGL2 exclusivamente al abrir el capítulo.
 */
export const MosaicTile: React.FC<MosaicTileProps> = React.memo(
  ({ scene, status, gridPlacementClass, onClick }) => {
    const isDay24 = scene.day === 24;
    const isDay02 = scene.day === 2;

    const getVignetteStyle = () => {
      if (isDay24) {
        return status === 'locked'
          ? 'bg-[#0B090E] border border-[#B89B59]/22 opacity-75'
          : 'bg-[#100D13] border border-[#B89B59]/38 hover:border-[#B89B59]/62 hover:bg-[#130F17]';
      }
      switch (status) {
        case 'locked':
          return 'bg-[#0A090D] border border-[#E8E3DE]/8 opacity-65 hover:border-[#E8E3DE]/14';
        case 'available':
          return 'bg-[#0D0B10] border border-[#E8E3DE]/12 hover:border-[#A51D35]/50 hover:bg-[#110E15]';
        case 'discovered':
          return 'bg-[#0D0B10] border border-[#B89B59]/22 hover:border-[#B89B59]/45 hover:bg-[#110E15]';
      }
    };

    const ornamentColor = isDay24
      ? 'text-[#B89B59]/55 group-hover:text-[#B89B59]/85'
      : status === 'discovered'
      ? 'text-[#B89B59]/42 group-hover:text-[#B89B59]/72'
      : 'text-[#E8E3DE]/30 group-hover:text-[#E8E3DE]/60';

    return (
      <article
        data-day={scene.day}
        data-tile-size={scene.tileSize}
        data-status={status}
        onClick={onClick}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            onClick();
          }
        }}
        aria-label={`Día ${scene.day}: ${
          status === 'locked'
            ? `Capítulo del ${scene.day} de diciembre`
            : `${scene.title} (${status === 'discovered' ? 'Descubierto' : 'Disponible'})`
        }`}
        className={`group relative rounded-lg overflow-hidden flex flex-col justify-between p-3.5 sm:p-4 cursor-pointer select-none transition-all duration-200 hover:-translate-y-0.5 ${gridPlacementClass} ${getVignetteStyle()}`}
      >
        {/* Cabecera minimalista: Numeral y estado */}
        <div className="flex items-start justify-between gap-2">
          <div className="flex items-baseline space-x-2">
            <span
              className={`font-serif leading-none tracking-tight ${
                isDay24
                  ? 'text-3xl sm:text-4xl text-[#B89B59] font-medium'
                  : status === 'discovered'
                  ? 'text-2xl sm:text-[1.75rem] text-[#B89B59]/90'
                  : status === 'locked'
                  ? 'text-2xl text-[#E8E3DE]/30'
                  : 'text-2xl sm:text-[1.75rem] text-[#E8E3DE]'
              }`}
            >
              {String(scene.day).padStart(2, '0')}
            </span>

            {!isDay02 && status !== 'locked' && (
              <span className="font-mono text-[10px] tracking-wider uppercase text-[#E8E3DE]/40 hidden sm:inline">
                {scene.themeLabel.split('·')[0].trim()}
              </span>
            )}
          </div>

          <div className="shrink-0">
            {status === 'locked' && (
              <span className="inline-flex items-center p-1 rounded border border-[#E8E3DE]/12 text-[#E8E3DE]/35">
                <Lock className="w-2.5 h-2.5" />
              </span>
            )}

            {status === 'available' && (
              <span
                className="inline-block w-1.5 h-1.5 rounded-full bg-[#A51D35]/85 mt-1.5"
                title="Disponible"
              />
            )}

            {status === 'discovered' && (
              <span
                className="inline-flex items-center justify-center text-xs text-[#B89B59]/80"
                title="Día descubierto"
                aria-hidden="true"
              >
                ✦
              </span>
            )}
          </div>
        </div>

        {/* Emblema ASCII tipográfico ligero y único */}
        <div className="my-auto py-2 flex items-center justify-center pointer-events-none">
          {status !== 'locked' ? (
            <pre
              className={`font-mono leading-[1.2] text-center transition-colors duration-200 ${
                isDay24 ? 'text-xs sm:text-sm' : isDay02 ? 'text-[9px]' : 'text-[10px] sm:text-[11px]'
              } ${ornamentColor}`}
            >
              {scene.miniAsciiOrnament.join('\n')}
            </pre>
          ) : (
            <pre className="font-mono text-[10px] text-[#A51D35]/40 tracking-[0.22em] text-center">
              {scene.abstractHintGlyph}
            </pre>
          )}
        </div>

        {/* Pie editorial limpio */}
        <div className="pt-1">
          <h3
            className={`font-serif leading-snug break-words ${
              isDay02
                ? 'text-xs sm:text-sm font-normal'
                : isDay24
                ? 'text-lg sm:text-2xl font-normal text-[#E8E3DE]'
                : 'text-sm sm:text-base font-normal'
            } ${status === 'locked' ? 'text-[#E8E3DE]/35 italic' : 'text-[#E8E3DE]/92'}`}
          >
            {status === 'locked' ? `${scene.day} de diciembre` : scene.title}
          </h3>

          {status !== 'locked' && !isDay02 && (
            <p className="font-sans text-[11px] text-[#E8E3DE]/48 leading-tight mt-0.5 line-clamp-1">
              {scene.sceneSummary}
            </p>
          )}
        </div>
      </article>
    );
  }
);
