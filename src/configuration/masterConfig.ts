/**
 * ============================================================================
 * CONFIGURACIÓN MAESTRA CENTRALIZADA — CALENDARIO DE ADVIENTO ASCII PARA YAIZA
 * ============================================================================
 * Centraliza nombres, fechas, carta final, vehículos/personajes configurables,
 * paleta visual y escala adaptativa sobre el perfil artístico de cada escena.
 */

export type QualityPreset = 'auto' | 'low' | 'medium' | 'high';

export type ResolvedQualityLevel = 'low' | 'medium' | 'high';

export interface QualityPresetSpec {
  /** Multiplicador sobre las columnas artísticas ideales de la escena (acotado por minColsFloor) */
  densityScale: number;
  targetFps: number;
  sourceScale: number;
  particleScale: number;
  allowPrecomputedDowngrade: boolean;
}

export const MASTER_CONFIG = {
  PROJECT_TITLE: '24 días, 24 secretos, un único destino.',
  DEDICATION: 'Para Yaiza.',
  RECIPIENT_NAME: 'Yaiza',

  TARGET_YEAR: 2026,
  TARGET_MONTH: 11, // 11 = Diciembre en JS Date (0-indexado)
  TOTAL_DAYS: 24,
  TIMEZONE: 'Europe/Madrid',

  /**
   * Exclusivo de entorno de desarrollo (`npm run dev`):
   * En compilación de producción (`npm run build`), import.meta.env.DEV es false,
   * excluyendo la galería QA del bundle final y activando el calendario real por fechas.
   */
  ALLOW_DEV_MODE: import.meta.env.DEV,
  DEFAULT_DEV_UNLOCK_ALL: import.meta.env.DEV,

  SECRET_MESSAGE_RAW: 'YAIZAYOTEELEGIRIASIEMPRE',
  SECRET_MESSAGE_FORMATTED: 'Yaiza, yo te elegiría siempre.',

  FINAL_ROMANTIC_LETTER: {
    salutation: 'Para Yaiza,',
    paragraphs: [
      'En un mundo lleno de oscuridad, volvería a buscarte.',
      'En cualquier arena, elegiría estar a tu lado.',
      'En cualquier carretera, querría que fueras mi compañera de viaje.',
      'No importa cuántas veces cambiara nuestra historia, mi elección seguiría siendo la misma: tú.',
      'Porque incluso si existieran mil universos distintos, en todos ellos querría encontrarte.',
    ],
    closing: 'Feliz Navidad, Yaiza.',
    signature: 'Te quiero.',
  },

  /** Modelos configurables para las escenas de motor */
  VEHICLE_CONFIG: {
    m4Label: 'BMW M4 Competition',
    e46Label: 'BMW M3 E46',
    m5Label: 'BMW M5 Nocturno',
    motoLabel: 'MotoGP de Competición',
    platePrefix: 'YZ',
  },

  /** Paleta oficial minimalista Fase VI para el calendario */
  PALETTE: {
    deepBlack: '#09090D',
    secondaryBlack: '#141217',
    ivory: '#E8E3DE',
    crimson: '#A51D35',
    darkMaroon: '#48101D',
    agedGold: '#B89B59',
  },

  /** Escalado adaptativo que respeta el mínimo artístico individual de cada escena */
  QUALITY_PRESETS: {
    low: {
      densityScale: 0.72,
      targetFps: 30,
      sourceScale: 0.75,
      particleScale: 0.55,
      allowPrecomputedDowngrade: true,
    },
    medium: {
      densityScale: 0.86,
      targetFps: 45,
      sourceScale: 0.9,
      particleScale: 0.85,
      allowPrecomputedDowngrade: false,
    },
    high: {
      densityScale: 1.0,
      targetFps: 60,
      sourceScale: 1.0,
      particleScale: 1.0,
      allowPrecomputedDowngrade: false,
    },
  } as Record<ResolvedQualityLevel, QualityPresetSpec>,
};
