import { cleanName } from './normalize';

export type Entry = { name: string; quantity: string | null };

/** "x3", "2 kg"… al final del texto. Un número suelto no cuenta: "Jabón 3 en 1" es un nombre. */
const QUANTITY =
  /^(.*\S)\s+(x\s*\d+|\d+(?:[.,]\d+)?\s*(?:kg|kilos?|gr?|lb|libras?|lt?|litros?|ml|und|unidad(?:es)?|paquetes?))$/i;

/** Separa el producto de la cantidad: "Leche entera x3" → Leche entera + x3. */
export function parseEntry(text: string): Entry {
  const name = cleanName(text);
  const match = QUANTITY.exec(name);
  if (!match) return { name, quantity: null };
  return { name: cleanName(match[1]), quantity: match[2].toLowerCase().replace(/^x\s+/, 'x') };
}
