import { useState, useEffect, useCallback, lazy, Suspense, type ComponentType, type LazyExoticComponent } from 'react';
import { MASTER_CONFIG } from './configuration/masterConfig';
import { SCENES_CATALOG, DaySceneDefinition } from './scenes/scenesCatalog';
import { verifyAll24PuzzlesIntegrity } from './puzzles/puzzleEngine';
import { isDayUnlockedInMadrid, getAdventClockStatus } from './utilities/dateUnlock';
import { soundscape } from './utilities/soundscape';
import { useAdventProgress } from './hooks/useAdventProgress';

// Componentes ligeros de portada
import { IntroLoader } from './components/intro/IntroLoader';
import { Header } from './components/header/Header';
import { SecretMessageRegister } from './components/progress/SecretMessageRegister';
import { BentoMosaicGrid } from './calendar/BentoMosaicGrid';
import { Toast } from './components/ui/Toast';

// Modales y vistas pesadas cargadas bajo demanda (Code Splitting)
const AsciiSceneViewerModal = lazy(() =>
  import('./components/viewer/AsciiSceneViewerModal').then((m) => ({
    default: m.AsciiSceneViewerModal,
  }))
);
const AsciiGuideModal = lazy(() =>
  import('./components/guide/AsciiGuideModal').then((m) => ({
    default: m.AsciiGuideModal,
  }))
);
const UnlockedAlbumModal = lazy(() =>
  import('./components/album/UnlockedAlbumModal').then((m) => ({
    default: m.UnlockedAlbumModal,
  }))
);
const FinalCinematicExperience = lazy(() =>
  import('./components/finale/FinalCinematicExperience').then((m) => ({
    default: m.FinalCinematicExperience,
  }))
);

// Herramientas QA y telemetría exclusivamente presentes en desarrollo (tree-shaked en producción)
// Se descubren con import.meta.glob para que tsc y vite build funcionen en CI cuando src/components/qa/ no está en el repo público.
const qaModules = import.meta.env.DEV
  ? import.meta.glob('./components/qa/*.tsx')
  : ({} as Record<string, () => Promise<Record<string, unknown>>>);

const loadQaModule = <P extends Record<string, unknown>>(
  path: string,
  exportName: string
): LazyExoticComponent<ComponentType<P>> | null => {
  const loader = qaModules[path];
  if (!loader) return null;
  return lazy(async () => {
    const mod = (await loader()) as Record<string, ComponentType<P>>;
    return { default: mod[exportName] };
  });
};

const InternalQaGallery = import.meta.env.DEV
  ? loadQaModule<{ isOpen: boolean; onClose: () => void }>(
      './components/qa/InternalQaGallery.tsx',
      'InternalQaGallery'
    )
  : null;

const PerfBenchmarkHud = import.meta.env.DEV
  ? loadQaModule<Record<string, never>>(
      './components/qa/PerfBenchmarkHud.tsx',
      'PerfBenchmarkHud'
    )
  : null;

const INTRO_SEEN_KEY = 'yaiza_intro_seen_session_v2';

export function App() {
  const [introFinished, setIntroFinished] = useState<boolean>(() => {
    try {
      const params = new URLSearchParams(window.location.search);
      if (
        params.get('skipIntro') === 'true' ||
        (import.meta.env.DEV && params.get('qa') === 'true')
      ) {
        return true;
      }
      return sessionStorage.getItem(INTRO_SEEN_KEY) === 'true';
    } catch {
      return false;
    }
  });

  const [showPerfHud] = useState<boolean>(() => {
    try {
      return import.meta.env.DEV && new URLSearchParams(window.location.search).get('perf') === 'true';
    } catch {
      return false;
    }
  });

  const handleFinishIntro = useCallback(() => {
    setIntroFinished(true);
    try {
      sessionStorage.setItem(INTRO_SEEN_KEY, 'true');
    } catch {}
  }, []);

  const {
    openedDays,
    solvedDays,
    quality,
    markDayOpened,
    markDaySolved,
    setQuality,
    solveAllForTesting,
    resetProgress,
    exportProgress,
    importProgress,
  } = useAdventProgress();

  const [devUnlockAll, setDevUnlockAll] = useState<boolean>(
    MASTER_CONFIG.DEFAULT_DEV_UNLOCK_ALL
  );
  const [simulatedDay, setSimulatedDay] = useState<number | null>(null);
  const [soundEnabled, setSoundEnabled] = useState(false);

  const [activeScene, setActiveScene] = useState<DaySceneDefinition | null>(null);
  const [isGuideOpen, setIsGuideOpen] = useState(false);
  const [isAlbumOpen, setIsAlbumOpen] = useState(false);
  const [isFinaleOpen, setIsFinaleOpen] = useState(false);
  const [isQaGalleryOpen, setIsQaGalleryOpen] = useState<boolean>(() => {
    try {
      return import.meta.env.DEV && new URLSearchParams(window.location.search).get('qa') === 'true';
    } catch {
      return false;
    }
  });
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  useEffect(() => {
    const check = verifyAll24PuzzlesIntegrity(SCENES_CATALOG);
    if (!check.passed) {
      console.error('Error en la validación de códigos ASCII:', check.errors);
    }
  }, []);

  const [clockStatus, setClockStatus] = useState(() =>
    getAdventClockStatus(MASTER_CONFIG.DEFAULT_DEV_UNLOCK_ALL, null)
  );

  useEffect(() => {
    const syncClock = () => {
      setClockStatus(getAdventClockStatus(devUnlockAll, simulatedDay));
    };
    syncClock();

    const intervalMs = clockStatus.isBeforeStart ? 1000 : 30000;
    const timer = window.setInterval(syncClock, intervalMs);
    const handleVisibilityOrFocus = () => {
      if (!document.hidden) syncClock();
    };
    document.addEventListener('visibilitychange', handleVisibilityOrFocus);
    window.addEventListener('focus', handleVisibilityOrFocus);

    return () => {
      window.clearInterval(timer);
      document.removeEventListener('visibilitychange', handleVisibilityOrFocus);
      window.removeEventListener('focus', handleVisibilityOrFocus);
    };
  }, [devUnlockAll, simulatedDay, clockStatus.isBeforeStart]);

  const checkDayUnlocked = useCallback(
    (day: number): boolean => isDayUnlockedInMadrid(day, devUnlockAll, simulatedDay),
    [devUnlockAll, simulatedDay, clockStatus.madridDateKey]
  );

  const handleOpenScene = useCallback(
    (scene: DaySceneDefinition) => {
      soundscape.playSceneOpen();
      markDayOpened(scene.day);
      setActiveScene(scene);
    },
    [markDayOpened]
  );

  const handleLockedClick = useCallback((scene: DaySceneDefinition) => {
    setToastMessage(
      `El capítulo ${scene.day} se desvelará el ${scene.day} de diciembre a medianoche (Europe/Madrid).`
    );
  }, []);

  useEffect(() => {
    if (!toastMessage) return;
    const t = setTimeout(() => setToastMessage(null), 3500);
    return () => clearTimeout(t);
  }, [toastMessage]);

  const handleSelectDayNumber = useCallback(
    (dayNum: number) => {
      const scene = SCENES_CATALOG.find((s) => s.day === dayNum);
      if (!scene) return;
      if (checkDayUnlocked(dayNum)) {
        handleOpenScene(scene);
      } else {
        handleLockedClick(scene);
      }
    },
    [checkDayUnlocked, handleOpenScene, handleLockedClick]
  );

  const handleNavigateDay = useCallback(
    (direction: 'prev' | 'next') => {
      if (!activeScene) return;
      const targetDay = direction === 'prev' ? activeScene.day - 1 : activeScene.day + 1;
      if (targetDay >= 1 && targetDay <= 24 && checkDayUnlocked(targetDay)) {
        const nextScene = SCENES_CATALOG.find((s) => s.day === targetDay);
        if (nextScene) {
          handleOpenScene(nextScene);
        }
      }
    },
    [activeScene, checkDayUnlocked, handleOpenScene]
  );

  const handleToggleSound = useCallback(() => {
    const next = soundscape.setEnabled(!soundEnabled);
    setSoundEnabled(next);
  }, [soundEnabled]);

  const handleToggleDevUnlockAll = useCallback(() => {
    setDevUnlockAll((prev) => !prev);
  }, []);

  const openGuide = useCallback(() => setIsGuideOpen(true), []);
  const closeGuide = useCallback(() => setIsGuideOpen(false), []);
  const openAlbum = useCallback(() => setIsAlbumOpen(true), []);
  const closeAlbum = useCallback(() => setIsAlbumOpen(false), []);
  const openFinale = useCallback(() => setIsFinaleOpen(true), []);
  const closeFinale = useCallback(() => setIsFinaleOpen(false), []);
  const openQa = useCallback(() => setIsQaGalleryOpen(true), []);
  const closeQa = useCallback(() => setIsQaGalleryOpen(false), []);
  const closeScene = useCallback(() => setActiveScene(null), []);

  return (
    <div className="min-h-screen bg-[#07070A] text-[#E6E1DC] relative selection:bg-[#6E1222] selection:text-[#E6E1DC] overflow-x-hidden">
      {/* 1. PRELUDIO CINEMATOGRÁFICO EN ARTE ASCII */}
      {!introFinished && <IntroLoader onComplete={handleFinishIntro} />}

      {/* Monitor de rendimiento solo en desarrollo (?perf=true) */}
      {import.meta.env.DEV && PerfBenchmarkHud && showPerfHud && (
        <Suspense fallback={null}>
          <PerfBenchmarkHud />
        </Suspense>
      )}

      {/* Penumbra ambiental sutil inspirada en la noche del Día 01 */}
      <div
        className="fixed inset-0 pointer-events-none z-0"
        style={{
          background:
            'radial-gradient(ellipse at 50% 0%, rgba(110, 16, 30, 0.05) 0%, #07070A 60%)',
        }}
        aria-hidden="true"
      />

      {introFinished && (
        <>
          {/* 2. CABECERA EDITORIAL SIMPLIFICADA */}
          <Header
            solvedCount={solvedDays.length}
            quality={quality}
            onChangeQuality={setQuality}
            soundEnabled={soundEnabled}
            onToggleSound={handleToggleSound}
            onOpenGuide={openGuide}
            onOpenAlbum={openAlbum}
            onLaunchFinale={openFinale}
            onOpenQaGallery={openQa}
            devUnlockAll={devUnlockAll}
            onToggleDevUnlockAll={handleToggleDevUnlockAll}
            simulatedDay={simulatedDay}
            onSetSimulatedDay={setSimulatedDay}
            onSolveAllForTesting={solveAllForTesting}
            onResetProgress={resetProgress}
          />

          {/* 2.5 BIENVENIDA ROMÁNTICA CON CUENTA ATRÁS ANTES DEL 1 DE DICIEMBRE */}
          {clockStatus.isBeforeStart && (
            <section
              aria-label="Cuenta atrás hasta el 1 de diciembre"
              className="relative z-10 w-full max-w-4xl mx-auto px-4 sm:px-6 mb-10"
            >
              <div className="border border-[#B89B59]/45 bg-[#141217]/90 px-5 py-6 sm:px-8 sm:py-7 text-center">
                <p className="text-[11px] font-mono uppercase tracking-[0.26em] text-[#B89B59] mb-2">
                  1 de diciembre de {MASTER_CONFIG.TARGET_YEAR} · Hora de Madrid
                </p>
                <h2 className="font-serif text-xl sm:text-2xl text-[#E8E3DE] tracking-wide mb-2">
                  Tu calendario aún guarda su primer latido, {MASTER_CONFIG.RECIPIENT_NAME}
                </h2>
                <p className="font-serif italic text-sm sm:text-base text-[#E8E3DE]/75 max-w-2xl mx-auto mb-5">
                  Cada medianoche de diciembre florecerá una nueva escena en arte ASCII y una letra
                  oculta pensada solo para ti. Vuelve cuando el reloj llegue a cero.
                </p>
                <div
                  className="inline-grid grid-cols-4 gap-2 sm:gap-4 font-mono"
                  aria-live="polite"
                >
                  {[
                    { value: clockStatus.countdown.days, label: 'días' },
                    { value: clockStatus.countdown.hours, label: 'horas' },
                    { value: clockStatus.countdown.minutes, label: 'min' },
                    { value: clockStatus.countdown.seconds, label: 'seg' },
                  ].map((item) => (
                    <div
                      key={item.label}
                      className="min-w-[62px] sm:min-w-[78px] px-2.5 py-2.5 border border-[#48101D] bg-[#09090D]"
                    >
                      <div className="text-lg sm:text-2xl font-bold text-[#E8E3DE] tabular-nums">
                        {String(item.value).padStart(2, '0')}
                      </div>
                      <div className="text-[10px] uppercase tracking-[0.18em] text-[#B89B59]/85 mt-0.5">
                        {item.label}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </section>
          )}

          {/* 3. HILO CRIPTOGRÁFICO DE LAS 24 LETRAS */}
          <SecretMessageRegister
            solvedDays={solvedDays}
            isDayUnlocked={checkDayUnlocked}
            onSelectDay={handleSelectDayNumber}
            onLaunchFinale={openFinale}
          />

          {/* 4. MOSAICO EDITORIAL LIGERO (0 <canvas> simultáneos) */}
          <BentoMosaicGrid
            openedDays={openedDays}
            solvedDays={solvedDays}
            isDayUnlocked={checkDayUnlocked}
            onOpenScene={handleOpenScene}
            onLockedClick={handleLockedClick}
          />

          {/* 5. PIE EDITORIAL DISCRETO */}
          <footer className="relative z-10 py-10 px-4 text-center border-t border-[#48101D]/40 max-w-6xl mx-auto font-serif italic text-xs sm:text-sm text-[#E6E1DC]/50 flex flex-col sm:flex-row items-center justify-between gap-2">
            <span>
              {MASTER_CONFIG.DEDICATION} {MASTER_CONFIG.PROJECT_TITLE}
            </span>
            <button
              type="button"
              onClick={() => setIntroFinished(false)}
              className="text-[#B89B59]/75 hover:text-[#B89B59] transition-colors cursor-pointer"
            >
              Volver a ver la Lycoris radiata →
            </button>
          </footer>
        </>
      )}

      {/* MODALES CARGADOS BAJO DEMANDA */}
      <Suspense fallback={null}>
        {activeScene && (
          <AsciiSceneViewerModal
            scene={activeScene}
            isSolved={solvedDays.includes(activeScene.day)}
            quality={quality}
            onClose={closeScene}
            onSolveDay={markDaySolved}
            onOpenGuide={openGuide}
            onNavigateDay={handleNavigateDay}
            hasPrev={activeScene.day > 1 && checkDayUnlocked(activeScene.day - 1)}
            hasNext={activeScene.day < 24 && checkDayUnlocked(activeScene.day + 1)}
          />
        )}

        {isGuideOpen && <AsciiGuideModal isOpen={isGuideOpen} onClose={closeGuide} />}

        {isAlbumOpen && (
          <UnlockedAlbumModal
            isOpen={isAlbumOpen}
            openedDays={openedDays}
            solvedDays={solvedDays}
            isDayUnlocked={checkDayUnlocked}
            onSelectScene={handleOpenScene}
            onExport={exportProgress}
            onImport={importProgress}
            onClose={closeAlbum}
          />
        )}

        {isFinaleOpen && (
          <FinalCinematicExperience isOpen={isFinaleOpen} onClose={closeFinale} />
        )}

        {import.meta.env.DEV && InternalQaGallery && isQaGalleryOpen && (
          <InternalQaGallery isOpen={isQaGalleryOpen} onClose={closeQa} />
        )}
      </Suspense>

      <Toast message={toastMessage} onClose={() => setToastMessage(null)} />
    </div>
  );
}

export default App;
