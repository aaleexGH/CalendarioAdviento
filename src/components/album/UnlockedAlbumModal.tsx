import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Grid, Download, Upload, CheckCircle2 } from 'lucide-react';
import { SCENES_CATALOG, DaySceneDefinition } from '../../scenes/scenesCatalog';

interface UnlockedAlbumModalProps {
  isOpen: boolean;
  openedDays: number[];
  solvedDays: number[];
  isDayUnlocked: (day: number) => boolean;
  onSelectScene: (scene: DaySceneDefinition) => void;
  onExport: () => string;
  onImport: (jsonStr: string) => boolean;
  onClose: () => void;
}

export const UnlockedAlbumModal: React.FC<UnlockedAlbumModalProps> = ({
  isOpen,
  openedDays,
  solvedDays,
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
    (s) => isDayUnlocked(s.day) || openedDays.includes(s.day) || solvedDays.includes(s.day)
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
          className="fixed inset-0 bg-[#09090D]/92"
          onClick={onClose}
        />

        <motion.div
          initial={{ opacity: 0, scale: 0.94, y: 15 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 10 }}
          className="relative z-10 w-full max-w-4xl max-h-[88vh] overflow-y-auto rounded-2xl border border-[#B89B59]/55 bg-[#110E14] p-5 sm:p-7 shadow-2xl text-[#E6E1DC]"
        >
          <div className="flex flex-wrap items-center justify-between gap-2 pb-3 mb-4 border-b border-[#B89B59]/25">
            <div className="flex items-center space-x-2">
              <Grid className="w-5 h-5 text-[#B89B59]" />
              <h2 id="album-modal-title" className="font-serif text-xl sm:text-2xl text-[#B89B59]">
                Álbum de Escenas y Memoria Criptográfica
              </h2>
            </div>

            <div className="flex items-center space-x-2">
              <button
                type="button"
                onClick={handleDownloadJson}
                className="flex items-center space-x-1 px-3 py-1.5 rounded bg-[#09090D] hover:bg-[#48101D] border border-[#B89B59]/40 font-mono text-xs text-[#B89B59] cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Exportar Progreso</span>
              </button>

              <button
                type="button"
                onClick={() => setShowImportBox(!showImportBox)}
                className="flex items-center space-x-1 px-3 py-1.5 rounded bg-[#09090D] hover:bg-[#48101D] border border-[#E6E1DC]/25 font-mono text-xs text-[#E6E1DC] cursor-pointer"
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
            <div className="mb-4 p-2.5 rounded bg-[#48101D]/50 border border-[#B89B59]/40 font-mono text-xs text-[#B89B59]">
              {statusMsg}
            </div>
          )}

          {showImportBox && (
            <div className="mb-5 p-4 rounded-xl bg-[#09090D] border border-[#B89B59]/40">
              <p className="font-mono text-xs text-[#E6E1DC]/80 mb-2">
                Pega aquí el contenido del archivo JSON exportado anteriormente:
              </p>
              <textarea
                rows={3}
                value={importText}
                onChange={(e) => setImportText(e.target.value)}
                className="w-full p-2.5 rounded bg-[#110E14] border border-[#E6E1DC]/20 font-mono text-xs text-[#E6E1DC]"
                placeholder='{"openedDays": [1,2], "solvedDays": [1]}'
              />
              <button
                type="button"
                onClick={handleImportSubmit}
                className="mt-2 px-4 py-1.5 rounded bg-[#8B0015] text-[#E6E1DC] font-mono text-xs cursor-pointer"
              >
                Restaurar Progreso
              </button>
            </div>
          )}

          {/* Lista de escenas disponibles en el álbum */}
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
            {unlockedScenes.map((scene) => {
              const solved = solvedDays.includes(scene.day);
              return (
                <div
                  key={scene.day}
                  onClick={() => {
                    onClose();
                    onSelectScene(scene);
                  }}
                  className="p-3.5 rounded-xl bg-[#09090D] border border-[#B89B59]/30 hover:border-[#D62839] transition-all cursor-pointer flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-center justify-between font-mono text-[10px] text-[#B89B59] mb-1">
                      <span>DÍA {String(scene.day).padStart(2, '0')}</span>
                      {solved ? (
                        <span className="flex items-center space-x-1 text-[#B89B59] font-bold">
                          <CheckCircle2 className="w-3 h-3" />
                          <span>LETRA [{scene.letter}]</span>
                        </span>
                      ) : (
                        <span className="text-[#E6E1DC]/45">PENDIENTE</span>
                      )}
                    </div>
                    <h3 className="font-serif text-base text-[#E6E1DC]">{scene.title}</h3>
                    <pre className="my-2 py-1.5 bg-[#110E14] rounded font-mono text-[8px] text-[#D62839] text-center">
                      {scene.miniAsciiOrnament.join('\n')}
                    </pre>
                  </div>
                  <p className="font-serif italic text-xs text-[#E6E1DC]/75 line-clamp-2">
                    {scene.romanticQuote}
                  </p>
                </div>
              );
            })}
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};
