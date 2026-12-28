import { parseEntry, type Entry } from './entry';
import { cleanName } from './normalize';

const NUMBERS: Record<string, string> = {
  un: '1',
  una: '1',
  uno: '1',
  dos: '2',
  tres: '3',
  cuatro: '4',
  cinco: '5',
  seis: '6',
  siete: '7',
  ocho: '8',
  nueve: '9',
  diez: '10',
  doce: '12',
  medio: '1/2',
  media: '1/2',
};

const UNITS: Record<string, string> = {
  kilo: 'kg',
  kilos: 'kg',
  kg: 'kg',
  gramo: 'g',
  gramos: 'g',
  libra: 'libra',
  libras: 'libras',
  litro: 'l',
  litros: 'l',
  paquete: 'paquete',
  paquetes: 'paquetes',
  bolsa: 'bolsa',
  bolsas: 'bolsas',
};

/** "2 kilos de papa", "tres leches", "media libra de queso": la cantidad va delante. */
const SPOKEN_QUANTITY = new RegExp(
  `^(\\d+(?:[.,]\\d+)?|${Object.keys(NUMBERS).join('|')})\\s+` +
    `(?:(${Object.keys(UNITS).join('|')})\\s+)?(?:de\\s+)?(.+)$`,
  'i',
);

const capitalize = (text: string) => text.charAt(0).toUpperCase() + text.slice(1);

function parseSpokenItem(text: string): Entry {
  const match = SPOKEN_QUANTITY.exec(cleanName(text));
  if (!match) {
    const entry = parseEntry(text);
    return { ...entry, name: capitalize(entry.name) };
  }
  const [, amount, unit, name] = match;
  const number = NUMBERS[amount.toLowerCase()] ?? amount;
  const quantity = unit ? `${number} ${UNITS[unit.toLowerCase()]}` : `x${number}`;
  return { name: capitalize(cleanName(name)), quantity };
}

/**
 * Lo dictado de una vez, en productos: "leche, huevos y 2 kilos de papa" son tres. Separa por comas
 * y por "y"/"e", así que "sal y pimienta" también se separa: se puede corregir en la lista.
 */
export function parseSpoken(text: string): Entry[] {
  return text
    // Una coma o un punto entre cifras es un decimal: "1,5 litros".
    .split(/(?<!\d)[,.](?!\d)|;|\s+(?:y|e)\s+/i)
    .map((piece) => piece.trim())
    .filter((piece) => /\p{L}/u.test(piece))
    .map(parseSpokenItem);
}
