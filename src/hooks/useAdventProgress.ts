import { useState, useEffect, useCallback } from 'react';
import { MASTER_CONFIG, QualityPreset } from '../configuration/masterConfig';

const STORAGE_KEY = 'yaiza_ascii_advent_2026_v2';

export interface AdventProgressState {
  openedDays: number[];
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

export function useAdventProgress() {
  const [state, setState] = useState<AdventProgressState>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return DEFAULT_STATE;
      const parsed = JSON.parse(raw);
      return {
        openedDays: Array.isArray(parsed.openedDays) ? parsed.openedDays : [],
        solvedDays: Array.isArray(parsed.solvedDays) ? parsed.solvedDays : [],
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
      if (prev.openedDays.includes(day)) return prev;
      return {
        ...prev,
        openedDays: [...prev.openedDays, day].sort((a, b) => a - b),
      };
    });
  }, []);

  const markDaySolved = useCallback((day: number) => {
    setState((prev) => {
      const nextOpened = prev.openedDays.includes(day)
        ? prev.openedDays
        : [...prev.openedDays, day].sort((a, b) => a - b);
      const nextSolved = prev.solvedDays.includes(day)
        ? prev.solvedDays
        : [...prev.solvedDays, day].sort((a, b) => a - b);
      return {
        ...prev,
        openedDays: nextOpened,
        solvedDays: nextSolved,
      };
    });
  }, []);

  const setQuality = useCallback((quality: QualityPreset) => {
    setState((prev) => ({ ...prev, quality }));
  }, []);

  const solveAllForTesting = useCallback(() => {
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
        ...state,
      },
      null,
      2
    );
  }, [state]);

  const importProgress = useCallback((jsonStr: string): boolean => {
    try {
      const parsed = JSON.parse(jsonStr);
      if (!Array.isArray(parsed.openedDays) || !Array.isArray(parsed.solvedDays)) {
        return false;
      }
      const validOpened = parsed.openedDays.filter(
        (d: unknown) => typeof d === 'number' && d >= 1 && d <= 24
      );
      const validSolved = parsed.solvedDays.filter(
        (d: unknown) => typeof d === 'number' && d >= 1 && d <= 24
      );
      setState((prev) => ({
        ...prev,
        openedDays: validOpened,
        solvedDays: validSolved,
      }));
      return true;
    } catch {
      return false;
    }
  }, []);

  return {
    openedDays: state.openedDays,
    solvedDays: state.solvedDays,
    quality: state.quality,
    markDayOpened,
    markDaySolved,
    setQuality,
    solveAllForTesting,
    resetProgress,
    exportProgress,
    importProgress,
  };
}
