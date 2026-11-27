export type AsciiTone =
  | 'void'
  | 'muted'
  | 'ivory'
  | 'crimson'
  | 'intenseRed'
  | 'maroon'
  | 'gold'
  | 'secret';

export interface InteractiveHotspot {
  id: string;
  /** Coordenada X normalizada (0 a 1) en el lienzo ASCII */
  x: number;
  /** Coordenada Y normalizada (0 a 1) en el lienzo ASCII */
  y: number;
  /** Radio de interacción normalizado */
  radius: number;
  /** Etiqueta descriptiva accesible */
  label: string;
  /** Fragmento o código ASCII que revela al activarse */
  revealedText: string;
  /** Si requiere interacción (clic/toque) para hacerse nítido */
  requiresInteraction?: boolean;
}

export interface CursorState {
  /** Posición X normalizada (0 a 1) */
  x: number;
  /** Posición Y normalizada (0 a 1) */
  y: number;
  /** Si el cursor o dedo está dentro del lienzo */
  active: boolean;
  /** Si el usuario acaba de pulsar */
  pressed: boolean;
}

export interface SceneRenderParams {
  day: number;
  time: number; // Tiempo acumulado en segundos
  cols: number;
  rows: number;
  cursor: CursorState;
  activeHotspotIds: string[];
  revealAllSecrets?: boolean;
}
