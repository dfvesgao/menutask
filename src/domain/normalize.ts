/** Limpia lo que se escribe: sin espacios de más ni puntos o comas al final. */
export function cleanName(text: string): string {
  return text
    .replace(/\s+/g, ' ')
    .replace(/[\s.,;:]+$/, '')
    .trim();
}

/** Clave para comparar nombres: "  Piña. " y "pina" son el mismo producto. */
export function nameKey(text: string): string {
  return cleanName(text)
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase();
}
