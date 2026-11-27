import { useState, useEffect, useCallback } from 'react';
import { MASTER_CONFIG, QualityPreset } from '../configuration/masterConfig';

const STORAGE_KEY = 'yaiza_ascii_advent_2026_v2';

export interface AdventProgressState {
  openedDays: number[];
  /** Conservado sincronizado por compatibilidad con copias de seguridad previas */
  solvedDays: number[];
  quality: QualityPreset;
}

const DEFAULT_STATE: AdventProgressState = {
  openedDays: [],
  solvedDays: [],
  quality: 'auto',
};

function sanitizeQuality(q: unknown): QualityPreset {
  if (q === 'low' || q === 'medium' || q === 'high' || q === 'auto') return q;
  if (q === 'ultra') return 'high';
  return 'auto';
}

function mergeDayLists(...lists: unknown[]): number[] {
  const unique = new Set<number>();
  for (const list of lists) {
    if (!Array.isArray(list)) continue;
    for (const item of list) {
      const n = Number(item);
      if (Number.isInteger(n) && n >= 1 && n <= MASTER_CONFIG.TOTAL_DAYS) {
        unique.add(n);
      }
    }
  }
  return Array.from(unique).sort((a, b) => a - b);
}

export function useAdventProgress() {
  const [state, setState] = useState<AdventProgressState>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return DEFAULT_STATE;
      const parsed = JSON.parse(raw);
      // Migración compatible: fusiona días abiertos y resueltos previos sin borrar progreso
      const discovered = mergeDayLists(parsed.openedDays, parsed.solvedDays);
      return {
        openedDays: discovered,
        solvedDays: discovered,
        quality: sanitizeQuality(parsed.quality),
      };
    } catch {
      return DEFAULT_STATE;
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (e) {
      console.warn('No se pudo guardar en localStorage:', e);
    }
  }, [state]);

  const markDayOpened = useCallback((day: number) => {
    setState((prev) => {
      if (prev.openedDays.includes(day) && prev.solvedDays.includes(day)) return prev;
      const next = mergeDayLists(prev.openedDays, prev.solvedDays, [day]);
      return {
        ...prev,
        openedDays: next,
        solvedDays: next,
      };
    });
  }, []);

  const setQuality = useCallback((quality: QualityPreset) => {
    setState((prev) => ({ ...prev, quality }));
  }, []);

  const discoverAllForTesting = useCallback(() => {
    const all24 = Array.from({ length: MASTER_CONFIG.TOTAL_DAYS }, (_, i) => i + 1);
    setState((prev) => ({
      ...prev,
      openedDays: all24,
      solvedDays: all24,
    }));
  }, []);

  const resetProgress = useCallback(() => {
    setState(DEFAULT_STATE);
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch {}
  }, []);

  const exportProgress = useCallback((): string => {
    return JSON.stringify(
      {
        project: MASTER_CONFIG.PROJECT_TITLE,
        recipient: MASTER_CONFIG.RECIPIENT_NAME,
        exportedAt: new Date().toISOString(),
        openedDays: state.openedDays,
        solvedDays: state.openedDays,
        quality: state.quality,
      },
      null,
      2
    );
  }, [state]);

  const importProgress = useCallback((jsonString: string): boolean => {
    try {
      const parsed = JSON.parse(jsonString);
      if (!parsed || (!Array.isArray(parsed.openedDays) && !Array.isArray(parsed.solvedDays))) {
        return false;
      }
      const discovered = mergeDayLists(parsed.openedDays, parsed.solvedDays);
      setState({
        openedDays: discovered,
        solvedDays: discovered,
        quality: sanitizeQuality(parsed.quality),
      });
      return true;
    } catch {
      return false;
    }
  }, []);

  return {
    discoveredDays: state.openedDays,
    quality: state.quality,
    markDayOpened,
    setQuality,
    discoverAllForTesting,
    resetProgress,
    exportProgress,
    importProgress,
  };
}
