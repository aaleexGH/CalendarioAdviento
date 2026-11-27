import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Grid, Download, Upload, CheckCircle2 } from 'lucide-react';
import { SCENES_CATALOG, DaySceneDefinition } from '../../scenes/scenesCatalog';

interface UnlockedAlbumModalProps {
  isOpen: boolean;
  discoveredDays: number[];
  isDayUnlocked: (day: number) => boolean;
  onSelectScene: (scene: DaySceneDefinition) => void;
  onExport: () => string;
  onImport: (jsonStr: string) => boolean;
  onClose: () => void;
}

export const UnlockedAlbumModal: React.FC<UnlockedAlbumModalProps> = ({
  isOpen,
  discoveredDays,
  isDayUnlocked,
  onSelectScene,
  onExport,
  onImport,
  onClose,
}) => {
  const [importText, setImportText] = useState('');
  const [showImportBox, setShowImportBox] = useState(false);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);

  if (!isOpen) return null;

  const unlockedScenes = SCENES_CATALOG.filter(
    (s) => isDayUnlocked(s.day) || discoveredDays.includes(s.day)
  );

  const handleDownloadJson = () => {
    const data = onExport();
    const blob = new Blob([data], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'progreso-calendario-yaiza.json';
    a.click();
    URL.revokeObjectURL(url);
    setStatusMsg('Progreso exportado correctamente.');
  };

  const handleImportSubmit = () => {
    const ok = onImport(importText);
    if (ok) {
      setStatusMsg('Progreso restaurado con éxito.');
      setShowImportBox(false);
      setImportText('');
    } else {
      setStatusMsg('Formato JSON no válido.');
    }
  };

  return (
    <AnimatePresence>
      <div
        className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 overflow-y-auto"
        role="dialog"
        aria-modal="true"
        aria-labelledby="album-modal-title"
      >
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 bg-[#07070A]/94"
          onClick={onClose}
        />

        <motion.div
          initial={{ opacity: 0, scale: 0.96, y: 12 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.97, y: 8 }}
          className="relative z-10 w-full max-w-4xl max-h-[88vh] overflow-y-auto rounded-2xl border border-[#E8E3DE]/14 bg-[#0D0B10] p-5 sm:p-7 shadow-2xl text-[#E6E1DC]"
        >
          <div className="flex flex-wrap items-center justify-between gap-2 pb-3 mb-4 border-b border-[#E8E3DE]/12">
            <div className="flex items-center space-x-2">
              <Grid className="w-5 h-5 text-[#B89B59]" />
              <h2 id="album-modal-title" className="font-serif text-xl sm:text-2xl text-[#D4BE8A]">
                Álbum de Recuerdos
              </h2>
            </div>

            <div className="flex items-center space-x-2">
              <button
                type="button"
                onClick={handleDownloadJson}
                className="flex items-center space-x-1 px-3 py-1.5 rounded bg-[#07070A] hover:bg-[#320D16] border border-[#B89B59]/35 font-mono text-xs text-[#B89B59] cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Exportar Progreso</span>
              </button>

              <button
                type="button"
                onClick={() => setShowImportBox(!showImportBox)}
                className="flex items-center space-x-1 px-3 py-1.5 rounded bg-[#07070A] hover:bg-[#320D16] border border-[#E6E1DC]/20 font-mono text-xs text-[#E6E1DC] cursor-pointer"
              >
                <Upload className="w-3.5 h-3.5" />
                <span>Importar</span>
              </button>

              <button
                type="button"
                onClick={onClose}
                className="p-1.5 rounded-full hover:bg-[#E6E1DC]/10 text-[#E6E1DC]/70 cursor-pointer"
                aria-label="Cerrar álbum"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
          </div>

          {statusMsg && (
            <div className="mb-4 p-2.5 rounded bg-[#320D16]/60 border border-[#B89B59]/35 font-mono text-xs text-[#B89B59]">
              {statusMsg}
            </div>
          )}

          {showImportBox && (
            <div className="mb-5 p-4 rounded-xl bg-[#07070A] border border-[#B89B59]/30">
              <p className="font-mono text-xs text-[#E6E1DC]/80 mb-2">
                Pega aquí el contenido del archivo JSON exportado anteriormente:
              </p>
              <textarea
                rows={3}
                value={importText}
                onChange={(e) => setImportText(e.target.value)}
                className="w-full p-2.5 rounded bg-[#0D0B10] border border-[#E6E1DC]/15 font-mono text-xs text-[#E6E1DC]"
                placeholder='{"openedDays": [1, 2, 3]}'
              />
              <button
                type="button"
                onClick={handleImportSubmit}
                className="mt-2 px-4 py-1.5 rounded bg-[#4D1422] hover:bg-[#6E1A2D] text-[#E6E1DC] font-mono text-xs cursor-pointer"
              >
                Restaurar Progreso
              </button>
            </div>
          )}

          {unlockedScenes.length === 0 ? (
            <p className="py-10 text-center font-serif italic text-sm text-[#E6E1DC]/55">
              Aún no se ha abierto ningún capítulo. A partir del 1 de diciembre irán apareciendo aquí todos tus recuerdos.
            </p>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
              {unlockedScenes.map((scene) => {
                const discovered = discoveredDays.includes(scene.day);
                return (
                  <div
                    key={scene.day}
                    onClick={() => {
                      onClose();
                      onSelectScene(scene);
                    }}
                    className="p-3.5 rounded-xl bg-[#07070A] border border-[#E8E3DE]/12 hover:border-[#B89B59]/45 transition-all cursor-pointer flex flex-col justify-between"
                  >
                    <div>
                      <div className="flex items-center justify-between font-mono text-[10px] text-[#B89B59]/85 mb-1">
                        <span>DÍA {String(scene.day).padStart(2, '0')}</span>
                        {discovered ? (
                          <span className="flex items-center space-x-1 text-[#B89B59]">
                            <CheckCircle2 className="w-3 h-3" />
                            <span>Descubierto</span>
                          </span>
                        ) : (
                          <span className="text-[#E6E1DC]/40">Por abrir</span>
                        )}
                      </div>
                      <h3 className="font-serif text-base text-[#E6E1DC]">{scene.title}</h3>
                      <pre className="my-2 py-1.5 bg-[#0D0B10] rounded font-mono text-[9px] text-[#B89B59]/60 text-center">
                        {scene.miniAsciiOrnament.join('\n')}
                      </pre>
                    </div>
                    <p className="font-serif italic text-xs text-[#E6E1DC]/70 line-clamp-2">
                      {discovered ? scene.romanticQuote : 'Toca para abrir este capítulo.'}
                    </p>
                  </div>
                );
              })}
            </div>
          )}
        </motion.div>
      </div>
    </AnimatePresence>
  );
};
