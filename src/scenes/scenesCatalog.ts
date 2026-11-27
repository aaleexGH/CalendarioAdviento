import { InteractiveHotspot } from '../ascii-engine/core/types';
import { PuzzleEncodingType } from '../puzzles/puzzleEngine';

export type MosaicTileSize =
  | 'small'       // 1x1 (Día 2)
  | 'horizontal'  // 2x1 rectangular horizontal
  | 'vertical'    // 1x2 rectangular vertical
  | 'large'       // 2x2 escena protagonista
  | 'panoramic';  // 4x2 (Día 24 protagonista especial)

export type NarrativeTheme =
  | 'tokyo_ghoul'
  | 'death_note'
  | 'chainsaw_man'
  | 'hunger_games'
  | 'divergent'
  | 'bmw'
  | 'motogp'
  | 'synthesis';

export interface DaySceneDefinition {
  day: number;
  title: string;
  sceneSummary: string;
  theme: NarrativeTheme;
  themeLabel: string;
  tileSize: MosaicTileSize;
  /** Emblema ASCII editorial ligero mostrado en la casilla del calendario */
  miniAsciiOrnament: string[];
  /** Pista visual abstracta cuando la casilla aún está bloqueada por fecha */
  abstractHintGlyph: string;
  romanticQuote: string;
  narrative: string;
  asciiDecimal: number;
  letter: string;
  encodingType: PuzzleEncodingType;
  encodedClue: string;
  hotspots: InteractiveHotspot[];
  hints: [string, string, string];
}

export const SCENES_CATALOG: DaySceneDefinition[] = [
  {
    day: 1,
    title: 'Bajo el mismo paraguas',
    sceneSummary: 'Kaneki y Touka bajo lluvia cálida de Tokio',
    theme: 'tokyo_ghoul',
    themeLabel: 'Tokyo Ghoul · Lluvia Nocturna',
    tileSize: 'large',
    miniAsciiOrnament: ['  .─⌒─.  ', ' ╱  │  ╲ ', ' ·  │  · '],
    abstractHintGlyph: '// || //',
    romanticQuote:
      '«Si Kaneki pudo encontrar su hogar en Touka, yo también tengo muy claro dónde está el mío.»',
    narrative:
      'Bajo el paraguas carmesí, Tokio se vuelve silencio y lluvia mientras dos siluetas comparten un mismo latido.',
    asciiDecimal: 89,
    letter: 'Y',
    encodingType: 'decimal',
    encodedClue: '89',
    hotspots: [
      {
        id: 'd1-rain',
        x: 0.5,
        y: 0.87,
        radius: 0.14,
        label: 'Reflejo en la acera',
        revealedText: 'Código decimal: 89',
        requiresInteraction: true,
      },
    ],
    hints: [
      'Pista 1: Observa el margen inferior bajo los abrigos cuando amaina la lluvia.',
      'Pista 2: El número decimal escondido es 89.',
      'Pista 3: En ASCII, el 89 equivale a la letra mayúscula «Y».',
    ],
  },
  {
    day: 2,
    title: 'Lycoris carmesí',
    sceneSummary: 'Flor esbelta con estambres arqueados',
    theme: 'tokyo_ghoul',
    themeLabel: 'Tokyo Ghoul · Lycoris radiata',
    tileSize: 'small',
    miniAsciiOrnament: [' \\│/ ', ' ─*─ '],
    abstractHintGlyph: '* | *',
    romanticQuote:
      '«Quiero que lo nuestro florezca incluso donde solo crecen Lycoris radiata.»',
    narrative:
      'Sola frente a la noche abisal, la Lycoris radiata despliega catorce estambres dorados y pétalos carmesí que respiran luz.',
    asciiDecimal: 65,
    letter: 'A',
    encodingType: 'decimal',
    encodedClue: '65',
    hotspots: [
      {
        id: 'd2-crown',
        x: 0.5,
        y: 0.14,
        radius: 0.15,
        label: 'Corona de estambres',
        revealedText: 'Código decimal: 65',
        requiresInteraction: true,
      },
    ],
    hints: [
      'Pista 1: El primer código alfabético mayúsculo corona los estambres.',
      'Pista 2: El valor decimal grabado en la escena es 65.',
      'Pista 3: El código ASCII 65 corresponde a la letra «A».',
    ],
  },
  {
    day: 3,
    title: 'Fruta en la sombra',
    sceneSummary: 'Manzana roja 3D sobre el cuaderno abierto',
    theme: 'death_note',
    themeLabel: 'Death Note · Manzana Carmesí',
    tileSize: 'horizontal',
    miniAsciiOrnament: ['   ,/   ', '  (  )  ', '  ─┴─   '],
    abstractHintGlyph: '01001001',
    romanticQuote:
      '«No necesito escribir nuestro futuro en ningún cuaderno. Prefiero vivirlo contigo.»',
    narrative:
      'Sobre hojas de marfil y tapas oscuras, una manzana lacada gira despacio mientras flotan motas doradas.',
    asciiDecimal: 73,
    letter: 'I',
    encodingType: 'binary',
    encodedClue: '01001001',
    hotspots: [
      {
        id: 'd3-book',
        x: 0.5,
        y: 0.85,
        radius: 0.14,
        label: 'Página del cuaderno',
        revealedText: 'Binario 01001001 (73)',
        requiresInteraction: true,
      },
    ],
    hints: [
      'Pista 1: Ocho bits flanquean la manzana entre sombra y luz.',
      'Pista 2: La secuencia binaria 01001001 equivale a 73 en decimal.',
      'Pista 3: El código ASCII 73 corresponde a la letra «I».',
    ],
  },
  {
    day: 4,
    title: 'M4 Competition Nocturno',
    sceneSummary: 'Parrilla doble carmesí y faros Ángel Eyes',
    theme: 'bmw',
    themeLabel: 'Motor · BMW M4 Competition',
    tileSize: 'vertical',
    miniAsciiOrnament: ['  ╱───╲  ', ' ○──┬──○ '],
    abstractHintGlyph: 'YZ-0x5A',
    romanticQuote:
      '«Ni un seis cilindros en línea suena tan bien como tu risa.»',
    narrative:
      'En una calle invernal de Tokio, los riñones verticales y las ópticas Angel Eyes recortan la noche sobre asfalto húmedo.',
    asciiDecimal: 90,
    letter: 'Z',
    encodingType: 'hex',
    encodedClue: '0x5A',
    hotspots: [
      {
        id: 'd4-grille',
        x: 0.5,
        y: 0.86,
        radius: 0.14,
        label: 'Reflejo en el asfalto',
        revealedText: 'Hexadecimal 0x5A (90)',
        requiresInteraction: true,
      },
    ],
    hints: [
      'Pista 1: Busca la matrícula nocturna hexadecimal bajo el paragolpes.',
      'Pista 2: 0x5A en base 16 equivale a 5×16 + 10 = 90.',
      'Pista 3: El código ASCII 90 es la última letra del abecedario: «Z».',
    ],
  },
  {
    day: 5,
    title: 'El Sinsajo dorado',
    sceneSummary: 'Emblema alado entre brasas ascendentes',
    theme: 'hunger_games',
    themeLabel: 'Los Juegos del Hambre · Sinsajo',
    tileSize: 'horizontal',
    miniAsciiOrnament: ['  ╲ ╱  ', ' ──◇── ', '  ╱ ╲  '],
    abstractHintGlyph: '* 0x41 *',
    romanticQuote:
      '«Que el Capitolio se quede con la victoria. Yo me quedo contigo.»',
    narrative:
      'Dorado como una promesa indestructible, el broche del Sinsajo arde despacio rodeado de chispas que ascienden.',
    asciiDecimal: 65,
    letter: 'A',
    encodingType: 'hex',
    encodedClue: '0x41',
    hotspots: [
      {
        id: 'd5-crest',
        x: 0.5,
        y: 0.85,
        radius: 0.14,
        label: 'Base entre brasas',
        revealedText: 'Hexadecimal 0x41 (65)',
        requiresInteraction: true,
      },
    ],
    hints: [
      'Pista 1: Bajo el anillo dorado brilla un código hexadecimal corto.',
      'Pista 2: 0x41 equivale a 4×16 + 1 = 65 en decimal.',
      'Pista 3: El código ASCII 65 representa la letra «A».',
    ],
  },
  {
    day: 6,
    title: 'Visera de circuito',
    sceneSummary: 'Casco MotoGP 3D con reflejo nocturno',
    theme: 'motogp',
    themeLabel: 'Motor · Casco MotoGP',
    tileSize: 'horizontal',
    miniAsciiOrnament: ['  .───.  ', ' ╱ ─── ╲ ', '  ╲___╱  '],
    abstractHintGlyph: '[8] [9]',
    romanticQuote:
      '«Ni una pole position me haría tanta ilusión como verte.»',
    narrative:
      'Fibra de carbono lacada en rojo y marfil; en la visera oscura se reflejan los focos del circuito antes de la salida.',
    asciiDecimal: 89,
    letter: 'Y',
    encodingType: 'decimal',
    encodedClue: '89',
    hotspots: [
      {
        id: 'd6-visor',
        x: 0.25,
        y: 0.5,
        radius: 0.16,
        label: 'Dígito lateral de pista',
        revealedText: 'Dígitos 8 y 9 -> 89',
        requiresInteraction: true,
      },
    ],
    hints: [
      'Pista 1: Dos dígitos dorados escoltan los flancos del casco.',
      'Pista 2: Al juntar el flanco izquierdo y el derecho obtienes 89.',
      'Pista 3: En ASCII decimal, 89 es la letra «Y».',
    ],
  },
  {
    day: 7,
    title: 'Dos cafés en Anteiku',
    sceneSummary: 'Tazas humeantes junto a la lluvia de Tokio',
    theme: 'tokyo_ghoul',
    themeLabel: 'Tokyo Ghoul · Café Anteiku',
    tileSize: 'large',
    miniAsciiOrnament: ['  ~   ~  ', ' ┌─┐ ┌─┐ ', ' └─┘ └─┘ '],
    abstractHintGlyph: '< 0x4F >',
    romanticQuote:
      '«Me tomaría todos los cafés de Anteiku si fueras tú quien estuviera enfrente.»',
    narrative:
      'Sobre madera cálida descansan dos tazas recién servidas; fuera llueve despacio mientras el vapor dibuja espirales doradas.',
    asciiDecimal: 79,
    letter: 'O',
    encodingType: 'hex',
    encodedClue: '0x4F',
    hotspots: [
      {
        id: 'd7-table',
        x: 0.5,
        y: 0.85,
        radius: 0.14,
        label: 'Posavasos grabado',
        revealedText: 'Hexadecimal 0x4F (79)',
        requiresInteraction: true,
      },
    ],
    hints: [
      'Pista 1: Frente a las dos tazas aparece el valor hexadecimal < 0x4F >.',
      'Pista 2: 0x4F en hexadecimal suma 4×16 + 15 = 79.',
      'Pista 3: En la tabla ASCII, 79 es la letra «O».',
    ],
  },
  {
    day: 8,
    title: 'Motor de Pochita',
    sceneSummary: 'Pochita 3D con hoja frontal y anilla dorada',
    theme: 'chainsaw_man',
    themeLabel: 'Chainsaw Man · Pochita',
    tileSize: 'horizontal',
    miniAsciiOrnament: ['  ─┬─   ', '  ╱ ╲═○ '],
    abstractHintGlyph: '0101 0100',
    romanticQuote:
      '«Pochita le entregó su corazón a Denji; yo tengo bastante claro a quién le entregaría el mío.»',
    narrative:
      'Un brillo naranja envuelve a Pochita mientras la anilla dorada de su cola late al ritmo de pequeñas chispas.',
    asciiDecimal: 84,
    letter: 'T',
    encodingType: 'binary',
    encodedClue: '01010100',
    hotspots: [
      {
        id: 'd8-cord',
        x: 0.74,
        y: 0.34,
        radius: 0.14,
        label: 'Chispa binaria lateral',
        revealedText: 'Binario 01010100 (84)',
        requiresInteraction: true,
      },
    ],
    hints: [
      'Pista 1: Dos bloques binarios de 4 bits flotan sobre Pochita: 0101 y 0100.',
      'Pista 2: 01010100 en binario equivale al número decimal 84.',
      'Pista 3: El carácter ASCII 84 es la letra «T».',
    ],
  },
  {
    day: 9,
    title: 'Tres cuervos al alba',
    sceneSummary: 'Silueta alada de Tris y aves en vuelo',
    theme: 'divergent',
    themeLabel: 'Divergente · Tres Cuervos',
    tileSize: 'small',
    miniAsciiOrnament: [' ^   ^ ', '   ^   '],
    abstractHintGlyph: '* 69 *',
    romanticQuote:
      '«Una elección puede transformarte. La mía volvería a ser estar contigo.»',
    narrative:
      'Tres cuervos baten las alas sobre un resplandor dorado recordando que el coraje verdadero no pide permiso.',
    asciiDecimal: 69,
    letter: 'E',
    encodingType: 'decimal',
    encodedClue: '69',
    hotspots: [
      {
        id: 'd9-wing',
        x: 0.7,
        y: 0.24,
        radius: 0.16,
        label: 'Ala en vuelo',
        revealedText: 'Código decimal: 69',
        requiresInteraction: true,
      },
    ],
    hints: [
      'Pista 1: Junto a la trayectoria de los cuervos flota un número de dos cifras.',
      'Pista 2: El número decimal escondido es 69.',
      'Pista 3: En ASCII, el 69 representa la letra «E».',
    ],
  },
  {
    day: 10,
    title: 'Clásico M3 E46',
    sceneSummary: 'Coupé plateado con doble aro Ángel Eyes',
    theme: 'bmw',
    themeLabel: 'Motor · BMW M3 E46',
    tileSize: 'horizontal',
    miniAsciiOrnament: ['  ┌───┐  ', ' ═(∘∘)═  '],
    abstractHintGlyph: '069 KM/H',
    romanticQuote:
      '«Podría tener el BMW de mis sueños, pero el asiento del copiloto seguiría siendo tuyo.»',
    narrative:
      'Líneas atemporales, aluminio bajo la luna y cuatro aros luminosos mirando el asfalto con serenidad legendaria.',
    asciiDecimal: 69,
    letter: 'E',
    encodingType: 'decimal',
    encodedClue: '69',
    hotspots: [
      {
        id: 'd10-hud',
        x: 0.5,
        y: 0.85,
        radius: 0.14,
        label: 'Marcador inferior',
        revealedText: 'Velocidad ASCII: 69',
        requiresInteraction: true,
      },
    ],
    hints: [
      'Pista 1: En el margen inferior luce el registro [ 069 KM/H ].',
      'Pista 2: Ignora el cero inicial: el código decimal es 69.',
      'Pista 3: El valor 69 corresponde a la letra «E».',
    ],
  },
  {
    day: 11,
    title: 'Mirada en la penumbra',
    sceneSummary: 'Ryuk contemplando la manzana carmesí',
    theme: 'death_note',
    themeLabel: 'Death Note · Ryuk y Manzana',
    tileSize: 'vertical',
    miniAsciiOrnament: ['  · ◉ ·  ', '  ╲   ╱  '],
    abstractHintGlyph: '0x4C',
    romanticQuote:
      '«Te quiero más de lo que Ryuk quiere a las manzanas, y eso ya es decir.»',
    narrative:
      'Ojos carmesí y plumas oscuras vigilan desde arriba una única manzana encendida que concentra toda la luz del lienzo.',
    asciiDecimal: 76,
    letter: 'L',
    encodingType: 'hex',
    encodedClue: '0x4C',
    hotspots: [
      {
        id: 'd11-apple',
        x: 0.5,
        y: 0.84,
        radius: 0.15,
        label: 'Sombra bajo la manzana',
        revealedText: 'Hexadecimal 0x4C (76)',
        requiresInteraction: true,
      },
    ],
    hints: [
      'Pista 1: En la zona inferior brilla el hexadecimal 0x4C.',
      'Pista 2: 4×16 + 12 = 76 en sistema decimal.',
      'Pista 3: El código ASCII 76 corresponde a la letra «L».',
    ],
  },
  {
    day: 12,
    title: 'Brasas en la arena',
    sceneSummary: 'Katniss y Peeta iluminados por fuego dorado',
    theme: 'hunger_games',
    themeLabel: 'Los Juegos del Hambre · Katniss y Peeta',
    tileSize: 'large',
    miniAsciiOrnament: [' ·  *  · ', '  ╱   ╲  ', ' ─  ·  ─ '],
    abstractHintGlyph: '01000101',
    romanticQuote:
      '«Te voy a querer más que el fuego a las brasas.»',
    narrative:
      'Chispas doradas ascienden entre ambos mientras el calor de la arena confirma una promesa inquebrantable.',
    asciiDecimal: 69,
    letter: 'E',
    encodingType: 'binary',
    encodedClue: '01000101',
    hotspots: [
      {
        id: 'd12-sky',
        x: 0.5,
        y: 0.13,
        radius: 0.18,
        label: 'Chispas superiores',
        revealedText: 'Binario 01000101 (69)',
        requiresInteraction: true,
      },
    ],
    hints: [
      'Pista 1: En lo alto de las brasas aparecen ocho bits alternos.',
      'Pista 2: La palabra binaria 01000101 suma 64 + 4 + 1 = 69.',
      'Pista 3: El carácter ASCII 69 es la letra «E».',
    ],
  },
  {
    day: 13,
    title: 'Inclinación al límite',
    sceneSummary: 'MotoGP tumbada en curva nocturna',
    theme: 'motogp',
    themeLabel: 'Motor · MotoGP en Curva',
    tileSize: 'horizontal',
    miniAsciiOrnament: ['    ╱─  ', ' ──(○)  '],
    abstractHintGlyph: '[ 71 ]',
    romanticQuote:
      '«De todas las curvas del circuito, mi favorita sigue siendo la de tu sonrisa.»',
    narrative:
      'Estelas rojas de velocidad y carenado carmesí-dorado abrazan el vértice mientras el disco de freno arde bajo la noche.',
    asciiDecimal: 71,
    letter: 'G',
    encodingType: 'decimal',
    encodedClue: '71',
    hotspots: [
      {
        id: 'd13-number',
        x: 0.5,
        y: 0.85,
        radius: 0.14,
        label: 'Dorsal sobre el piano',
        revealedText: 'Dorsal decimal: 71',
        requiresInteraction: true,
      },
    ],
    hints: [
      'Pista 1: Busca el dorsal dorado al pie de la trazada.',
      'Pista 2: El número decimal marcado es 71.',
      'Pista 3: El carácter ASCII 71 corresponde a la letra «G».',
    ],
  },
  {
    day: 14,
    title: 'Abrazo bajo luna roja',
    sceneSummary: 'Kaneki y Touka abrazados entre destellos',
    theme: 'tokyo_ghoul',
    themeLabel: 'Tokyo Ghoul · Kaneki y Touka',
    tileSize: 'vertical',
    miniAsciiOrnament: ['   ╭─╮   ', '   ╰─╯   ', '  ─ · ─  '],
    abstractHintGlyph: '[ 0x49 ]',
    romanticQuote:
      '«Contigo nunca me haría falta esconderme detrás de ninguna máscara.»',
    narrative:
      'Una luna roja enmarca sus siluetas entrelazadas mientras filamentos luminosos envuelven el abrazo con ternura.',
    asciiDecimal: 73,
    letter: 'I',
    encodingType: 'hex',
    encodedClue: '0x49',
    hotspots: [
      {
        id: 'd14-moon',
        x: 0.5,
        y: 0.85,
        radius: 0.14,
        label: 'Reflejo lunar inferior',
        revealedText: 'Hexadecimal 0x49 (73)',
        requiresInteraction: true,
      },
    ],
    hints: [
      'Pista 1: En la parte inferior resplandece [ 0x49 ].',
      'Pista 2: 0x49 hexadecimal equivale a 4×16 + 9 = 73.',
      'Pista 3: En ASCII, el 73 es la letra «I».',
    ],
  },
  {
    day: 15,
    title: 'Horizonte de Chicago',
    sceneSummary: 'Skyline nocturno y emblemas de 5 facciones',
    theme: 'divergent',
    themeLabel: 'Divergente · Chicago y Facciones',
    tileSize: 'horizontal',
    miniAsciiOrnament: ['   ││    ', ' ┌┐││┌┐  ', ' └┴┴┴┴┘  '],
    abstractHintGlyph: '[ 082 ]',
    romanticQuote:
      '«Entre las cinco facciones, siempre elegiría aquella en la que estuvieras tú.»',
    narrative:
      'Un reflector barre la silueta de los rascacielos sobre cinco emblemas encendidos en oro, carmesí y marfil.',
    asciiDecimal: 82,
    letter: 'R',
    encodingType: 'decimal',
    encodedClue: '82',
    hotspots: [
      {
        id: 'd15-skyline',
        x: 0.5,
        y: 0.85,
        radius: 0.15,
        label: 'Eje de facciones',
        revealedText: 'Código decimal: 82',
        requiresInteraction: true,
      },
    ],
    hints: [
      'Pista 1: Sobre la línea inferior del horizonte aparece [ 082 ].',
      'Pista 2: El código decimal de la escena es 82.',
      'Pista 3: En ASCII, 82 equivale a la letra «R».',
    ],
  },
  {
    day: 16,
    title: 'Promesa bajo luna llena',
    sceneSummary: 'Denji junto a Pochita frente al cielo nocturno',
    theme: 'chainsaw_man',
    themeLabel: 'Chainsaw Man · Denji y Pochita',
    tileSize: 'horizontal',
    miniAsciiOrnament: ['   ( )   ', '  · ─ ·  '],
    abstractHintGlyph: '01001001',
    romanticQuote:
      '«“Muéstrame tus sueños”, le dijo Pochita a Denji. El mío es tan sencillo como desayunar contigo y tenerte cerca al acabar el día.»',
    narrative:
      'Recortados frente a una gran luna de marfil, Denji y Pochita comparten silencio y chispas anaranjadas.',
    asciiDecimal: 73,
    letter: 'I',
    encodingType: 'binary',
    encodedClue: '01001001',
    hotspots: [
      {
        id: 'd16-horizon',
        x: 0.5,
        y: 0.84,
        radius: 0.15,
        label: 'Horizonte lunar',
        revealedText: 'Binario 01001001 (73)',
        requiresInteraction: true,
      },
    ],
    hints: [
      'Pista 1: Ocho bits emergen discretos en la franja inferior.',
      'Pista 2: 01001001 equivale a 73 en sistema decimal.',
      'Pista 3: En ASCII, 73 es la letra «I».',
    ],
  },
  {
    day: 17,
    title: 'Autopista nocturna M5',
    sceneSummary: 'BMW M5 3D avanzando bajo haces de xenón',
    theme: 'bmw',
    themeLabel: 'Motor · BMW M5 Nocturno',
    tileSize: 'horizontal',
    miniAsciiOrnament: ['   ╱ ╲   ', '  ╱ │ ╲  ', ' ╱  ·  ╲ '],
    abstractHintGlyph: '[6] [5]',
    romanticQuote:
      '«No hay motor que me acelere tanto el corazón como tú, ni carretera mejor que cualquiera contigo.»',
    narrative:
      'Las líneas del carril huyen bajo la noche mientras la berlina carmesí avanza cortando el viento con serenidad potente.',
    asciiDecimal: 65,
    letter: 'A',
    encodingType: 'decimal',
    encodedClue: '65',
    hotspots: [
      {
        id: 'd17-road',
        x: 0.5,
        y: 0.85,
        radius: 0.16,
        label: 'Balizas de carril',
        revealedText: 'Balizas 6 y 5 -> 65',
        requiresInteraction: true,
      },
    ],
    hints: [
      'Pista 1: Dos cifras escoltan las líneas luminosas del asfalto: [6] y [5].',
      'Pista 2: Combina ambas cifras para obtener 65.',
      'Pista 3: El código ASCII 65 representa la letra «A».',
    ],
  },
  {
    day: 18,
    title: 'Duelo de mentes',
    sceneSummary: 'Light y L frente a frente sobre tablero gótico',
    theme: 'death_note',
    themeLabel: 'Death Note · Light vs L',
    tileSize: 'large',
    miniAsciiOrnament: ['  ┼   ┼  ', ' ┌┴┐ ┌┴┐ ', ' └─┘ └─┘ '],
    abstractHintGlyph: '[ 0x53 ]',
    romanticQuote:
      '«Ni L podría calcular con exactitud cuántas ganas tengo de verte cada día.»',
    narrative:
      'Carmesí contra azul zafiro en tensión silenciosa; sobre el tablero gótico cada movimiento apunta hacia la verdad.',
    asciiDecimal: 83,
    letter: 'S',
    encodingType: 'hex',
    encodedClue: '0x53',
    hotspots: [
      {
        id: 'd18-board',
        x: 0.5,
        y: 0.85,
        radius: 0.15,
        label: 'Borde del tablero',
        revealedText: 'Hexadecimal 0x53 (83)',
        requiresInteraction: true,
      },
    ],
    hints: [
      'Pista 1: Bajo el tablero de contraste brilla la etiqueta [ 0x53 ].',
      'Pista 2: 0x53 equivale a 5×16 + 3 = 83.',
      'Pista 3: El código ASCII 83 es la letra «S».',
    ],
  },
  {
    day: 19,
    title: 'Diente de león y perla',
    sceneSummary: 'Semillas flotantes hacia una perla nacarada',
    theme: 'synthesis',
    themeLabel: 'Poesía Visual · Perla y Luz',
    tileSize: 'small',
    miniAsciiOrnament: [' ·  ○  · '],
    abstractHintGlyph: '(0)(7)(3)',
    romanticQuote:
      '«Como la perla de Peeta o “el diente de león en primavera”, contigo siempre vuelve la calma.»',
    narrative:
      'Vilano dorado que se desprende en cámara lenta hasta rozar el resplandor iridiscente de una perla suspendida.',
    asciiDecimal: 73,
    letter: 'I',
    encodingType: 'decimal',
    encodedClue: '73',
    hotspots: [
      {
        id: 'd19-seeds',
        x: 0.5,
        y: 0.18,
        radius: 0.16,
        label: 'Corona de semillas',
        revealedText: 'Trío (0)(7)(3) -> 73',
        requiresInteraction: true,
      },
    ],
    hints: [
      'Pista 1: Tres burbujas flotantes muestran (0), (7) y (3) en lo alto.',
      'Pista 2: La lectura decimal es 73.',
      'Pista 3: En ASCII, 73 corresponde a la letra «I».',
    ],
  },
  {
    day: 20,
    title: 'Duelo en la recta',
    sceneSummary: 'Dos MotoGP 3D rodando bajo focos del circuito',
    theme: 'motogp',
    themeLabel: 'Motor · Duelo MotoGP',
    tileSize: 'horizontal',
    miniAsciiOrnament: [' ═══▸   ', '   ═══▸ '],
    abstractHintGlyph: '~ 69 ~',
    romanticQuote:
      '«Aunque algún día llegue la bandera a cuadros, quiero haber corrido todas las vueltas contigo.»',
    narrative:
      'Dos prototipos 3D compiten brazo a brazo iluminados por torres de estadio, dejando trazos dorados y carmesí en el asfalto.',
    asciiDecimal: 69,
    letter: 'E',
    encodingType: 'decimal',
    encodedClue: '69',
    hotspots: [
      {
        id: 'd20-track',
        x: 0.5,
        y: 0.85,
        radius: 0.15,
        label: 'Meta nocturna',
        revealedText: 'Código decimal: 69',
        requiresInteraction: true,
      },
    ],
    hints: [
      'Pista 1: Sobre la línea de meta resplandece [ 69 ].',
      'Pista 2: El número decimal directo es 69.',
      'Pista 3: En ASCII, 69 equivale a la letra «E».',
    ],
  },
  {
    day: 21,
    title: 'Atardecer sin fronteras',
    sceneSummary: 'Tris y Cuatro unidos frente al sol dorado',
    theme: 'divergent',
    themeLabel: 'Divergente · Tris y Cuatro',
    tileSize: 'horizontal',
    miniAsciiOrnament: ['  ╭───╮  ', ' ─────── '],
    abstractHintGlyph: '[ 0x4D ]',
    romanticQuote:
      '«Si tuviera que enfrentarme a mis cuatro mayores miedos, me bastaría con tener tu mano.»',
    narrative:
      'Frente al disco cálido del atardecer, dos siluetas permanecen unidas mientras aves doradas cruzan el cielo.',
    asciiDecimal: 77,
    letter: 'M',
    encodingType: 'hex',
    encodedClue: '0x4D',
    hotspots: [
      {
        id: 'd21-horizon',
        x: 0.5,
        y: 0.85,
        radius: 0.15,
        label: 'Horizonte dorado',
        revealedText: 'Hexadecimal 0x4D (77)',
        requiresInteraction: true,
      },
    ],
    hints: [
      'Pista 1: Bajo las siluetas doradas aparece el código [ 0x4D ].',
      'Pista 2: 0x4D en hexadecimal vale 4×16 + 13 = 77.',
      'Pista 3: El código ASCII 77 representa la letra «M».',
    ],
  },
  {
    day: 22,
    title: 'Lluvia de verano',
    sceneSummary: 'Denji y Reze compartiendo noche lluviosa',
    theme: 'chainsaw_man',
    themeLabel: 'Chainsaw Man · Denji y Reze',
    tileSize: 'horizontal',
    miniAsciiOrnament: ['  ╱  ╱  ╱ ', ' ╱  ╱  ╱  '],
    abstractHintGlyph: '01010000',
    romanticQuote:
      '«¿Ratón de campo o ratón de ciudad? Mientras estés tú, me da igual dónde nos pille la lluvia.»',
    narrative:
      'Gotas de verano caen inclinadas bajo luces cálidas y destellos suaves que envuelven sus miradas.',
    asciiDecimal: 80,
    letter: 'P',
    encodingType: 'binary',
    encodedClue: '01010000',
    hotspots: [
      {
        id: 'd22-rain',
        x: 0.5,
        y: 0.14,
        radius: 0.16,
        label: 'Gota binaria superior',
        revealedText: 'Binario 01010000 (80)',
        requiresInteraction: true,
      },
    ],
    hints: [
      'Pista 1: En la lluvia superior cae la secuencia binaria 01010000.',
      'Pista 2: 64 + 16 = 80 en decimal.',
      'Pista 3: El carácter ASCII 80 es la letra «P».',
    ],
  },
  {
    day: 23,
    title: 'Ramo de mil flores',
    sceneSummary: 'Ramo completo 3D de lirios y Lycoris iluminadas',
    theme: 'tokyo_ghoul',
    themeLabel: 'Tokyo Ghoul · Ramo Completo',
    tileSize: 'large',
    miniAsciiOrnament: ['  ╲ │ ╱  ', ' ── ✦ ── ', '   ╱│╲   '],
    abstractHintGlyph: '[ 0x52 ]',
    romanticQuote:
      '«Ni doce distritos serían suficientes para encontrar a alguien como tú.»',
    narrative:
      'Once flores tridimensionales despliegan carmesí, oro, magenta y marfil entre estrellas vivas y tallos esmeralda.',
    asciiDecimal: 82,
    letter: 'R',
    encodingType: 'hex',
    encodedClue: '0x52',
    hotspots: [
      {
        id: 'd23-petal',
        x: 0.5,
        y: 0.87,
        radius: 0.16,
        label: 'Base del ramo estrellado',
        revealedText: 'Hexadecimal 0x52 (82)',
        requiresInteraction: true,
      },
    ],
    hints: [
      'Pista 1: Bajo los tallos esmeralda figura el sello [ 0x52 ].',
      'Pista 2: 0x52 en hexadecimal suma 5×16 + 2 = 82.',
      'Pista 3: En la tabla ASCII, 82 corresponde a la letra «R».',
    ],
  },
  {
    day: 24,
    title: 'Nuestro único destino',
    sceneSummary: 'Síntesis secuencial de nuestros 7 universos',
    theme: 'synthesis',
    themeLabel: '24 de Diciembre · Gran Síntesis',
    tileSize: 'panoramic',
    miniAsciiOrnament: [' ──  ✦  ── ', '  ·  24  ·  '],
    abstractHintGlyph: '* [ 69 ] *',
    romanticQuote:
      '«¿Real o no real? Que te volvería a elegir cada día de mi vida. Real.»',
    narrative:
      'Todas nuestras escenas, carreteras y flores desfilan en actos sucesivos hasta abrir la carta final.',
    asciiDecimal: 69,
    letter: 'E',
    encodingType: 'decimal',
    encodedClue: '69',
    hotspots: [
      {
        id: 'd24-crown',
        x: 0.5,
        y: 0.13,
        radius: 0.18,
        label: 'Última estrella del destino',
        revealedText: 'Código final decimal: 69',
        requiresInteraction: true,
      },
    ],
    hints: [
      'Pista 1: En lo más alto de la coronación final resplandece [ 69 ].',
      'Pista 2: Con esta última pieza cierras la palabra «SIEMPR_».',
      'Pista 3: El código ASCII 69 es la letra final «E».',
    ],
  },
];
