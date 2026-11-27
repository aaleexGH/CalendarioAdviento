import React, { useState } from 'react';
import {
  Volume2,
  VolumeX,
  BookOpen,
  Grid,
  SlidersHorizontal,
  Sparkles,
  Eye,
} from 'lucide-react';
import { MASTER_CONFIG, QualityPreset } from '../../configuration/masterConfig';

interface HeaderProps {
  solvedCount: number;
  quality: QualityPreset;
  onChangeQuality: (q: QualityPreset) => void;
  soundEnabled: boolean;
  onToggleSound: () => void;
  onOpenGuide: () => void;
  onOpenAlbum: () => void;
  onLaunchFinale: () => void;
  onOpenQaGallery?: () => void;
  devUnlockAll: boolean;
  onToggleDevUnlockAll: () => void;
  simulatedDay: number | null;
  onSetSimulatedDay: (d: number | null) => void;
  onSolveAllForTesting: () => void;
  onResetProgress: () => void;
}

function getSymbolicLycorisStage(solvedCount: number): { label: string; art: string[] } {
  if (solvedCount === 0) {
    return {
      label: 'Semilla en la penumbra',
      art: ['   . · .   ', '    (o)    ', '   ¯¯|¯¯   '],
    };
  }
  if (solvedCount < 7) {
    return {
      label: 'Brote carmesí',
      art: ['    \\|/    ', '    ▐█▌    ', '   ¯¯|¯¯   '],
    };
  }
  if (solvedCount < 14) {
    return {
      label: 'Capullo de medianoche',
      art: ['  \\ \\|/ /  ', '   ▀███▀   ', '    ▐█▌    '],
    };
  }
  if (solvedCount < 24) {
    return {
      label: 'Floración de invierno',
      art: [' * \\\\|// * ', '  ▀██▓██▀  ', '    ▐█▌    '],
    };
  }
  return {
    label: 'Plenitud de la Lycoris radiata',
    art: ['✦ \\\\\\|/// ✦', ' *▀██▓██▀* ', '   _▐█▌_   '],
  };
}

export const Header: React.FC<HeaderProps> = React.memo(
  ({
    solvedCount,
    quality,
    onChangeQuality,
    soundEnabled,
    onToggleSound,
    onOpenGuide,
    onOpenAlbum,
    onLaunchFinale,
    onOpenQaGallery,
    devUnlockAll,
    onToggleDevUnlockAll,
    simulatedDay,
    onSetSimulatedDay,
    onSolveAllForTesting,
    onResetProgress,
  }) => {
    const [showDevPanel, setShowDevPanel] = useState(false);
    const flowerStage = getSymbolicLycorisStage(solvedCount);

    return (
      <header className="relative z-10 pt-8 pb-6 md:pt-12 md:pb-8 px-4 sm:px-6 max-w-6xl mx-auto flex flex-col items-center text-center">
        {/* Navegación editorial minimalista */}
        <nav
          aria-label="Utilidades del calendario"
          className="w-full flex flex-wrap items-center justify-between gap-3 pb-4 mb-10 border-b border-[#E8E3DE]/10 text-xs"
        >
          <div className="flex items-center space-x-5">
            <button
              type="button"
              onClick={onOpenGuide}
              className="flex items-center space-x-1.5 font-serif italic text-sm text-[#E8E3DE]/85 hover:text-[#B89B59] transition-colors cursor-pointer"
            >
              <BookOpen className="w-3.5 h-3.5 text-[#B89B59]" />
              <span>Códice ASCII</span>
            </button>

            <button
              type="button"
              onClick={onOpenAlbum}
              className="flex items-center space-x-1.5 font-serif italic text-sm text-[#E8E3DE]/85 hover:text-[#B89B59] transition-colors cursor-pointer"
            >
              <Grid className="w-3.5 h-3.5 text-[#A51D35]" />
              <span>Álbum</span>
            </button>
          </div>

          <div className="flex items-center space-x-4">
            <div className="flex items-center space-x-1.5 font-serif italic text-xs text-[#E8E3DE]/65">
              <label htmlFor="ascii-quality-select">Detalle:</label>
              <select
                id="ascii-quality-select"
                value={quality}
                onChange={(e) => onChangeQuality(e.target.value as QualityPreset)}
                className="bg-[#141217] text-[#B89B59] focus:outline-none cursor-pointer border border-[#B89B59]/30 rounded px-1.5 py-0.5"
              >
                <option value="auto" className="bg-[#141217] text-[#E8E3DE]">
                  Automático
                </option>
                <option value="low" className="bg-[#141217] text-[#E8E3DE]">
                  Bajo
                </option>
                <option value="medium" className="bg-[#141217] text-[#E8E3DE]">
                  Medio
                </option>
                <option value="high" className="bg-[#141217] text-[#E8E3DE]">
                  Alto
                </option>
              </select>
            </div>

            <button
              type="button"
              onClick={onToggleSound}
              className="flex items-center space-x-1 font-serif italic text-xs text-[#E8E3DE]/70 hover:text-[#B89B59] transition-colors cursor-pointer"
              title={soundEnabled ? 'Silenciar ambiente' : 'Activar ambiente nocturno'}
              aria-label="Alternar sonido ambiental"
            >
              {soundEnabled ? (
                <>
                  <Volume2 className="w-3.5 h-3.5 text-[#B89B59]" />
                  <span className="hidden sm:inline text-[#B89B59]">Sonido</span>
                </>
              ) : (
                <>
                  <VolumeX className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">Silencio</span>
                </>
              )}
            </button>

            {import.meta.env.DEV && (
              <button
                type="button"
                onClick={() => setShowDevPanel((v) => !v)}
                className="flex items-center space-x-1 font-mono text-[10px] tracking-wider uppercase text-[#E8E3DE]/45 hover:text-[#B89B59] transition-colors cursor-pointer"
                title="Herramientas de auditoría"
              >
                <SlidersHorizontal className="w-3 h-3" />
                <span>Estudio QA</span>
              </button>
            )}
          </div>
        </nav>

        {/* Panel interno de desarrollo (excluido por completo en producción) */}
        {import.meta.env.DEV && showDevPanel && (
          <div className="w-full rounded-xl border border-[#B89B59]/40 bg-[#141217] p-4 mb-7 text-left text-xs">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-[#E8E3DE]/15">
              <div>
                <strong className="font-mono text-[#B89B59] block">
                  Auditoría y Fechas ({MASTER_CONFIG.TIMEZONE})
                </strong>
                <span className="text-[#E8E3DE]/60 text-[11px]">
                  Inspección técnica de escenas, rendimiento y bloqueo temporal.
                </span>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                {onOpenQaGallery && (
                  <button
                    type="button"
                    onClick={onOpenQaGallery}
                    className="px-3 py-1.5 rounded bg-[#A51D35] hover:bg-[#B9253F] border border-[#B89B59] text-[#E8E3DE] font-mono text-xs cursor-pointer flex items-center space-x-1.5"
                  >
                    <Eye className="w-3.5 h-3.5" />
                    <span>Galería QA (24 Escenas)</span>
                  </button>
                )}

                <button
                  type="button"
                  onClick={onToggleDevUnlockAll}
                  className="px-3 py-1.5 rounded bg-[#09090D] border border-[#E8E3DE]/25 text-[#E8E3DE] font-mono text-xs cursor-pointer"
                >
                  {devUnlockAll ? 'Usar Fecha Real' : 'Desbloquear 24 Días'}
                </button>

                <button
                  type="button"
                  onClick={onSolveAllForTesting}
                  className="px-3 py-1.5 rounded bg-[#B89B59] text-[#09090D] font-mono font-bold text-xs cursor-pointer"
                >
                  Resolver 24
                </button>

                <button
                  type="button"
                  onClick={onLaunchFinale}
                  className="px-3 py-1.5 rounded bg-[#48101D] border border-[#B89B59]/60 text-[#B89B59] font-mono text-xs cursor-pointer flex items-center space-x-1"
                >
                  <Sparkles className="w-3 h-3" />
                  <span>Final</span>
                </button>

                <button
                  type="button"
                  onClick={onResetProgress}
                  className="px-2.5 py-1.5 rounded bg-[#09090D] border border-[#E8E3DE]/20 text-[#E8E3DE]/70 font-mono text-xs cursor-pointer"
                >
                  Reiniciar
                </button>
              </div>
            </div>

            <div className="pt-3 flex flex-wrap items-center gap-1.5">
              <span className="font-mono text-[11px] text-[#E8E3DE]/65 mr-2">Simular Madrid:</span>
              <button
                type="button"
                onClick={() => {
                  if (devUnlockAll) onToggleDevUnlockAll();
                  onSetSimulatedDay(null);
                }}
                className={`px-2 py-1 rounded font-mono text-[11px] cursor-pointer ${
                  simulatedDay === null && !devUnlockAll
                    ? 'bg-[#A51D35] text-[#E8E3DE]'
                    : 'bg-[#09090D] text-[#E8E3DE]/60'
                }`}
              >
                Antes de Dic
              </button>
              {[1, 2, 6, 12, 18, 24].map((d) => (
                <button
                  key={d}
                  type="button"
                  onClick={() => {
                    if (devUnlockAll) onToggleDevUnlockAll();
                    onSetSimulatedDay(d);
                  }}
                  className={`px-2 py-1 rounded font-mono text-[11px] cursor-pointer ${
                    simulatedDay === d && !devUnlockAll
                      ? 'bg-[#A51D35] text-[#E8E3DE]'
                      : 'bg-[#09090D] text-[#E8E3DE]/70 hover:text-[#B89B59]'
                  }`}
                >
                  {d} Dic
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Emblema mínimo de la Lycoris radiata */}
        <div
          className="mb-3 flex flex-col items-center"
          title={`${flowerStage.label} (${solvedCount}/24)`}
        >
          <pre className="font-mono text-[10px] leading-[1.12] text-[#A51D35] select-none">
            {flowerStage.art.join('\n')}
          </pre>
          <span className="font-serif italic text-[11px] text-[#B89B59]/80 mt-1.5">
            {MASTER_CONFIG.DEDICATION}
          </span>
        </div>

        {/* Título Principal */}
        <h1 className="font-serif text-3xl sm:text-5xl md:text-[3.4rem] font-light tracking-wide text-[#E8E3DE] max-w-4xl leading-tight">
          {MASTER_CONFIG.PROJECT_TITLE}
        </h1>
      </header>
    );
  }
);
