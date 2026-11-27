import { MASTER_CONFIG } from '../configuration/masterConfig';

export type PuzzleEncodingType = 'decimal' | 'binary' | 'hex' | 'fragments';

export interface PuzzleDefinition {
  day: number;
  asciiDecimal: number;
  expectedLetter: string;
  encodingType: PuzzleEncodingType;
  encodedClue: string;
  hint1WhereToLook: string;
  hint2HowToInterpret: string;
  hint3DirectHelp: string;
}

/** Convierte un valor decimal ASCII (65-90) a binario de 8 bits */
export function decimalToBinary8(dec: number): string {
  return dec.toString(2).padStart(8, '0');
}

/** Convierte un valor decimal ASCII a hexadecimal con prefijo 0x */
export function decimalToHex(dec: number): string {
  return '0x' + dec.toString(16).toUpperCase().padStart(2, '0');
}

/**
 * Valida la respuesta introducida por Yaiza para un día concreto.
 * Acepta tanto la letra descifrada (ej: 'Y') como el código numérico
 * en decimal ('89'), binario ('01011001') o hexadecimal ('0x59' / '59')
 * para evitar cualquier frustración.
 */
export function validatePuzzleInput(
  input: string,
  asciiDecimal: number,
  expectedLetter: string
): { isValid: boolean; reason: string } {
  const clean = input.trim().toUpperCase().replace(/\s+/g, '');
  if (!clean) {
    return { isValid: false, reason: 'Introduce una letra o el código ASCII descubierto.' };
  }

  // 1. Letra exacta
  if (clean === expectedLetter.toUpperCase()) {
    return {
      isValid: true,
      reason: `¡Correcto! El código ASCII ${asciiDecimal} (${decimalToHex(
        asciiDecimal
      )} / ${decimalToBinary8(asciiDecimal)}) corresponde a la letra «${expectedLetter}».`,
    };
  }

  // 2. Valor decimal exacto
  if (clean === String(asciiDecimal) || clean === `0${asciiDecimal}`) {
    return {
      isValid: true,
      reason: `¡Código exacto (${asciiDecimal})! En la tabla ASCII representa la letra «${expectedLetter}».`,
    };
  }

  // 3. Valor binario de 8 bits
  const bin8 = decimalToBinary8(asciiDecimal);
  if (clean === bin8) {
    return {
      isValid: true,
      reason: `¡Secuencia binaria correcta (${bin8} = ${asciiDecimal})! Desbloquea la letra «${expectedLetter}».`,
    };
  }

  // 4. Valor hexadecimal (con o sin 0X)
  const hexRaw = asciiDecimal.toString(16).toUpperCase();
  if (clean === `0X${hexRaw}` || clean === hexRaw) {
    return {
      isValid: true,
      reason: `¡Valor hexadecimal correcto (0x${hexRaw} = ${asciiDecimal})! Corresponde a la letra «${expectedLetter}».`,
    };
  }

  return {
    isValid: false,
    reason: 'Ese valor aún no coincide. Usa los nodos [+] en la escena, la Guía ASCII o las 3 pistas.',
  };
}

/**
 * Tabla de referencia rápida de las letras necesarias para la Guía Interactiva ASCII
 */
export const ASCII_REFERENCE_TABLE = Array.from({ length: 26 }, (_, i) => {
  const dec = 65 + i;
  const letter = String.fromCharCode(dec);
  return {
    letter,
    decimal: dec,
    binary: decimalToBinary8(dec),
    hex: decimalToHex(dec),
  };
});

/**
 * Prueba automatizada de integridad matemática de los 24 días y el mensaje final
 */
export function verifyAll24PuzzlesIntegrity(
  days: { day: number; asciiDecimal: number; letter: string }[]
): { passed: boolean; assembledMessage: string; errors: string[] } {
  const errors: string[] = [];
  if (days.length !== 24) {
    errors.push(`Se esperaban 24 días y se encontraron ${days.length}.`);
  }

  let assembled = '';
  days.forEach((d, idx) => {
    const expectedDayNum = idx + 1;
    if (d.day !== expectedDayNum) {
      errors.push(`Desajuste en el índice del día ${d.day}.`);
    }
    const fromCode = String.fromCharCode(d.asciiDecimal);
    if (fromCode !== d.letter) {
      errors.push(
        `Día ${d.day}: ASCII ${d.asciiDecimal} produce '${fromCode}', pero se definió '${d.letter}'.`
      );
    }
    assembled += fromCode;
  });

  if (assembled !== MASTER_CONFIG.SECRET_MESSAGE_RAW) {
    errors.push(
      `El mensaje ensamblado '${assembled}' no coincide con '${MASTER_CONFIG.SECRET_MESSAGE_RAW}'.`
    );
  }

  return {
    passed: errors.length === 0,
    assembledMessage: assembled,
    errors,
  };
}
