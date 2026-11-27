/**
 * Cargador ligero y cacheado bajo demanda de ilustraciones fuente internas (`public/art/sources/`).
 * No precarga archivos al abrir el calendario para mantener la vista principal instantánea;
 * únicamente descarga cada fuente cuando el usuario abre la escena correspondiente.
 */

const BASE = import.meta.env.BASE_URL || '/';

const SOURCE_PATHS = {
  lycoris: `${BASE}art/sources/lycoris-hero.jpg`,
  bmw: `${BASE}art/sources/anime-bmw.jpg`,
  motogp: `${BASE}art/sources/anime-motogp.jpg`,
  rainCouple: `${BASE}art/sources/kaneki-touka-rain.jpg`,
  anteiku: `${BASE}art/sources/anteiku-coffee.jpg`,
  arena: `${BASE}art/sources/katniss-peeta-arena.jpg`,
} as const;

export type SourceArtKey = keyof typeof SOURCE_PATHS;

const imageCache = new Map<SourceArtKey, HTMLImageElement>();
const loadingSet = new Set<SourceArtKey>();
const failedSet = new Set<SourceArtKey>();
const listeners = new Set<() => void>();

export function subscribeSourceLoaded(cb: () => void): () => void {
  listeners.add(cb);
  return () => {
    listeners.delete(cb);
  };
}

export function getInternalSourceImage(key: SourceArtKey): HTMLImageElement | null {
  const existing = imageCache.get(key);
  if (existing && existing.complete && existing.naturalWidth > 0) {
    return existing;
  }

  if (!loadingSet.has(key) && !failedSet.has(key) && typeof Image !== 'undefined') {
    loadingSet.add(key);
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.decoding = 'async';
    img.src = SOURCE_PATHS[key];
    img.onload = () => {
      loadingSet.delete(key);
      imageCache.set(key, img);
      listeners.forEach((cb) => cb());
    };
    img.onerror = () => {
      loadingSet.delete(key);
      failedSet.add(key);
    };
  }

  return null;
}

/**
 * Carga bajo demanda desactivada en arranque global: solo solicita imágenes cuando
 * la escena activa las requiere explícitamente mediante `getInternalSourceImage`.
 */
export function preloadPrioritySources(): void {
  // Intencionalmente vacío: 0 descargas innecesarias en el calendario principal
}
