export type HybridRenderMode = 'hybrid' | 'dynamic' | 'precomputed';

export type SceneKey =
  | number
  | 'demo-bouquet'
  | 'demo-lycoris'
  | 'demo-bmw'
  | 'demo-characters';

export interface SceneArtProfile {
  /** Columnas objetivo en escritorio (prioridad definición y reconocimiento) */
  colsDesktop: number;
  /** Columnas adaptadas para móvil legible sin manchas */
  colsMobile: number;
  /** Mínimo infranqueable de columnas: ninguna optimización automática baja de aquí */
  minColsFloor: number;
  /** Arquitectura por defecto óptima para esta escena */
  preferredMode: HybridRenderMode;
  /** Resolución de composición interna antes de cuantizar */
  sourceW: number;
  sourceH: number;
  /** Tone-mapping artístico individual previo a ASCII */
  exposure: number;
  gamma: number;
  blackPoint: number;
  saturation: number;
  contrast: number;
  /** Fuerza e umbral de trazos direccionales Sobel */
  edgeWeight: number;
  edgeThreshold: number;
  /** Parámetros para secuencias de fotogramas precalculadas */
  precomputedFrames: number;
  precomputedFps: number;
}

const DEFAULT_ANIME_PROFILE: SceneArtProfile = {
  colsDesktop: 224,
  colsMobile: 100,
  minColsFloor: 92,
  preferredMode: 'hybrid',
  sourceW: 640,
  sourceH: 360,
  exposure: 1.24,
  gamma: 0.9,
  blackPoint: 0.05,
  saturation: 1.32,
  contrast: 1.24,
  edgeWeight: 0.48,
  edgeThreshold: 0.14,
  precomputedFrames: 14,
  precomputedFps: 12,
};

const DEFAULT_3D_HERO_PROFILE: SceneArtProfile = {
  colsDesktop: 224,
  colsMobile: 102,
  minColsFloor: 96,
  preferredMode: 'hybrid',
  sourceW: 640,
  sourceH: 360,
  exposure: 1.22,
  gamma: 0.92,
  blackPoint: 0.04,
  saturation: 1.38,
  contrast: 1.26,
  edgeWeight: 0.44,
  edgeThreshold: 0.14,
  precomputedFrames: 14,
  precomputedFps: 12,
};

const DEFAULT_VEHICLE_PROFILE: SceneArtProfile = {
  colsDesktop: 232,
  colsMobile: 104,
  minColsFloor: 96,
  preferredMode: 'hybrid',
  sourceW: 640,
  sourceH: 360,
  exposure: 1.24,
  gamma: 0.9,
  blackPoint: 0.05,
  saturation: 1.3,
  contrast: 1.28,
  edgeWeight: 0.56,
  edgeThreshold: 0.13,
  precomputedFrames: 14,
  precomputedFps: 12,
};

/**
 * Configuración artística individual por escena (Secciones 6.2 y 10 de Fase VI).
 * Evita imponer la misma exposición/densidad a escenas botánicas 3D, vehículos o retratos anime.
 */
export function getSceneArtProfile(sceneKey: SceneKey): SceneArtProfile {
  if (sceneKey === 'demo-bouquet') {
    return {
      ...DEFAULT_3D_HERO_PROFILE,
      colsDesktop: 240,
      colsMobile: 106,
      minColsFloor: 100,
      preferredMode: 'dynamic',
      exposure: 1.18,
      gamma: 0.96,
      blackPoint: 0.035,
      saturation: 1.44,
      contrast: 1.22,
      edgeWeight: 0.38,
      precomputedFrames: 14,
      precomputedFps: 12,
    };
  }

  if (sceneKey === 'demo-lycoris' || sceneKey === 2) {
    return {
      ...DEFAULT_3D_HERO_PROFILE,
      colsDesktop: 220,
      colsMobile: 98,
      minColsFloor: 88,
      preferredMode: 'dynamic',
      exposure: 1.22,
      gamma: 0.92,
      blackPoint: 0.04,
      saturation: 1.48,
      edgeWeight: 0.48,
      precomputedFrames: 14,
      precomputedFps: 12,
    };
  }

  if (sceneKey === 'demo-bmw' || sceneKey === 4) {
    return {
      ...DEFAULT_VEHICLE_PROFILE,
      colsDesktop: 236,
      colsMobile: 106,
      preferredMode: 'hybrid',
      exposure: 1.22,
      gamma: 0.92,
      blackPoint: 0.05,
      saturation: 1.32,
      contrast: 1.26,
      edgeWeight: 0.58,
      precomputedFrames: 14,
      precomputedFps: 12,
    };
  }

  if (sceneKey === 'demo-characters' || sceneKey === 1) {
    return {
      ...DEFAULT_ANIME_PROFILE,
      colsDesktop: 232,
      colsMobile: 106,
      preferredMode: 'hybrid',
      exposure: 1.18,
      gamma: 0.94,
      blackPoint: 0.05,
      saturation: 1.32,
      contrast: 1.22,
      edgeWeight: 0.52,
      precomputedFrames: 14,
      precomputedFps: 12,
    };
  }

  const day = Number(sceneKey);
  switch (day) {
    case 3: // Death Note Manzana sobre cuaderno (3D)
      return {
        ...DEFAULT_3D_HERO_PROFILE,
        colsDesktop: 224,
        exposure: 1.14,
        gamma: 0.96,
        saturation: 1.24,
        edgeWeight: 0.52,
      };
    case 5: // Sinsajo dorado entre brasas
      return {
        ...DEFAULT_3D_HERO_PROFILE,
        colsDesktop: 224,
        exposure: 1.08,
        gamma: 0.98,
        saturation: 1.24,
        edgeWeight: 0.52,
      };
    case 6: // Casco MotoGP 3D
      return {
        ...DEFAULT_VEHICLE_PROFILE,
        colsDesktop: 224,
        exposure: 1.26,
        gamma: 0.9,
      };
    case 7: // Dos cafés en Anteiku
      return {
        ...DEFAULT_ANIME_PROFILE,
        colsDesktop: 228,
        exposure: 1.22,
        gamma: 0.92,
        saturation: 1.32,
      };
    case 8: // Pochita 3D (Chainsaw Man)
      return {
        ...DEFAULT_3D_HERO_PROFILE,
        colsDesktop: 220,
        preferredMode: 'hybrid',
        exposure: 1.08,
        gamma: 0.98,
        saturation: 1.26,
        edgeWeight: 0.48,
      };
    case 9: // Tres cuervos de Tris (Divergente)
      return {
        ...DEFAULT_ANIME_PROFILE,
        colsDesktop: 224,
        exposure: 1.12,
        gamma: 0.96,
        saturation: 1.22,
        edgeWeight: 0.54,
      };
    case 10: // BMW M3 E46
      return {
        ...DEFAULT_VEHICLE_PROFILE,
        colsDesktop: 232,
        exposure: 1.2,
        gamma: 0.93,
      };
    case 11: // Ryuk y manzana
      return {
        ...DEFAULT_ANIME_PROFILE,
        colsDesktop: 228,
        exposure: 1.16,
        gamma: 0.95,
        saturation: 1.26,
        edgeWeight: 0.54,
      };
    case 12: // Katniss y Peeta
      return {
        ...DEFAULT_ANIME_PROFILE,
        colsDesktop: 232,
        exposure: 1.2,
        gamma: 0.92,
        saturation: 1.32,
      };
    case 13: // MotoGP en curva
      return {
        ...DEFAULT_VEHICLE_PROFILE,
        colsDesktop: 236,
        exposure: 1.24,
        gamma: 0.9,
      };
    case 14: // Abrazo Kaneki y Touka
      return {
        ...DEFAULT_ANIME_PROFILE,
        colsDesktop: 228,
        exposure: 1.24,
        gamma: 0.9,
      };
    case 15: // Skyline de Chicago y facciones Divergente
      return {
        ...DEFAULT_ANIME_PROFILE,
        colsDesktop: 228,
        exposure: 1.12,
        gamma: 0.96,
        saturation: 1.22,
        edgeWeight: 0.56,
      };
    case 16: // Denji y Pochita
      return {
        ...DEFAULT_ANIME_PROFILE,
        colsDesktop: 228,
        exposure: 1.24,
        gamma: 0.9,
        saturation: 1.38,
      };
    case 17: // BMW M5 carretera nocturna
      return {
        ...DEFAULT_VEHICLE_PROFILE,
        colsDesktop: 232,
        exposure: 1.24,
        gamma: 0.9,
      };
    case 18: // Light y L frente a frente
      return {
        ...DEFAULT_ANIME_PROFILE,
        colsDesktop: 232,
        exposure: 1.14,
        gamma: 0.95,
        saturation: 1.24,
        edgeWeight: 0.56,
      };
    case 19: // Diente de león y perla
      return {
        ...DEFAULT_3D_HERO_PROFILE,
        colsDesktop: 224,
        exposure: 1.22,
        gamma: 0.92,
      };
    case 20: // Dos motos MotoGP en circuito
      return {
        ...DEFAULT_VEHICLE_PROFILE,
        colsDesktop: 232,
        exposure: 1.24,
        gamma: 0.9,
      };
    case 21: // Tris y Cuatro al atardecer
      return {
        ...DEFAULT_ANIME_PROFILE,
        colsDesktop: 228,
        exposure: 1.08,
        gamma: 0.98,
        saturation: 1.22,
      };
    case 22: // Denji y Reze bajo la lluvia
      return {
        ...DEFAULT_ANIME_PROFILE,
        colsDesktop: 228,
        exposure: 1.12,
        gamma: 0.96,
        saturation: 1.24,
      };
    case 23: // Ramo completo de Lycoris radiata
      return {
        ...DEFAULT_3D_HERO_PROFILE,
        colsDesktop: 240,
        colsMobile: 106,
        minColsFloor: 100,
        preferredMode: 'dynamic',
        exposure: 1.18,
        gamma: 0.96,
        saturation: 1.46,
      };
    case 24: // Gran síntesis cinematográfica por actos sucesivos
      return {
        ...DEFAULT_3D_HERO_PROFILE,
        colsDesktop: 236,
        colsMobile: 104,
        minColsFloor: 96,
        preferredMode: 'hybrid',
        exposure: 1.22,
        gamma: 0.92,
        saturation: 1.38,
      };
    default:
      return DEFAULT_ANIME_PROFILE;
  }
}
