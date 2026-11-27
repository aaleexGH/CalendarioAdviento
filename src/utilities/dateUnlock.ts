import { MASTER_CONFIG } from '../configuration/masterConfig';

export interface AdventCountdown {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
}

export interface AdventClockStatus {
  isBeforeStart: boolean;
  isAfterChristmas: boolean;
  madridDateKey: string;
  countdown: AdventCountdown;
}

/**
 * Obtiene la fecha y hora actual en la zona horaria Europe/Madrid.
 */
export function getMadridNow(): Date {
  try {
    const now = new Date();
    const madridStr = now.toLocaleString('en-US', { timeZone: MASTER_CONFIG.TIMEZONE });
    return new Date(madridStr);
  } catch {
    return new Date();
  }
}

/**
 * Comprueba si el día `day` (1-24) está desbloqueado a partir de las 00:00 (Europe/Madrid).
 */
export function isDayUnlockedInMadrid(
  day: number,
  devUnlockAll = false,
  simulatedDecemberDay: number | null = null
): boolean {
  if (devUnlockAll) return true;
  if (simulatedDecemberDay !== null) {
    return simulatedDecemberDay >= day;
  }

  const now = getMadridNow();
  const year = now.getFullYear();
  const month = now.getMonth(); // 11 = Diciembre
  const date = now.getDate();

  if (year > MASTER_CONFIG.TARGET_YEAR) return true;
  if (year < MASTER_CONFIG.TARGET_YEAR) return false;

  if (month > MASTER_CONFIG.TARGET_MONTH) return true;
  if (month < MASTER_CONFIG.TARGET_MONTH) return false;

  return date >= day;
}

/**
 * Calcula el estado temporal del calendario en Europe/Madrid:
 * - Si aún no es 1 de diciembre de 2026 (00:00 Madrid), devuelve cuenta atrás exacta.
 * - Si ya pasó el 24 de diciembre de 2026, marca el calendario como completamente abierto.
 */
export function getAdventClockStatus(
  devUnlockAll = false,
  simulatedDecemberDay: number | null = null
): AdventClockStatus {
  const now = getMadridNow();
  const madridDateKey = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;

  if (devUnlockAll) {
    return {
      isBeforeStart: false,
      isAfterChristmas: false,
      madridDateKey,
      countdown: { days: 0, hours: 0, minutes: 0, seconds: 0 },
    };
  }

  if (simulatedDecemberDay !== null) {
    const isBefore = simulatedDecemberDay <= 0;
    return {
      isBeforeStart: isBefore,
      isAfterChristmas: simulatedDecemberDay >= 25,
      madridDateKey: `sim-${simulatedDecemberDay}`,
      countdown: isBefore
        ? { days: 1, hours: 0, minutes: 0, seconds: 0 }
        : { days: 0, hours: 0, minutes: 0, seconds: 0 },
    };
  }

  const startMadrid = new Date(
    MASTER_CONFIG.TARGET_YEAR,
    MASTER_CONFIG.TARGET_MONTH,
    1,
    0,
    0,
    0,
    0
  );
  const diffMs = startMadrid.getTime() - now.getTime();
  const isBeforeStart = diffMs > 0;

  const isAfterChristmas =
    now.getFullYear() > MASTER_CONFIG.TARGET_YEAR ||
    (now.getFullYear() === MASTER_CONFIG.TARGET_YEAR &&
      (now.getMonth() > MASTER_CONFIG.TARGET_MONTH ||
        (now.getMonth() === MASTER_CONFIG.TARGET_MONTH && now.getDate() > MASTER_CONFIG.TOTAL_DAYS)));

  if (!isBeforeStart) {
    return {
      isBeforeStart: false,
      isAfterChristmas,
      madridDateKey,
      countdown: { days: 0, hours: 0, minutes: 0, seconds: 0 },
    };
  }

  const totalSec = Math.max(0, Math.floor(diffMs / 1000));
  const days = Math.floor(totalSec / 86400);
  const hours = Math.floor((totalSec % 86400) / 3600);
  const minutes = Math.floor((totalSec % 3600) / 60);
  const seconds = totalSec % 60;

  return {
    isBeforeStart: true,
    isAfterChristmas: false,
    madridDateKey,
    countdown: { days, hours, minutes, seconds },
  };
}
