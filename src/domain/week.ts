/** Días con menú, de lunes (1) a sábado (6). */
export const MENU_DAYS = [
  { day: 1, name: 'Lunes' },
  { day: 2, name: 'Martes' },
  { day: 3, name: 'Miércoles' },
  { day: 4, name: 'Jueves' },
  { day: 5, name: 'Viernes' },
  { day: 6, name: 'Sábado' },
] as const;

/** Día de la semana, de 1 (lunes) a 7 (domingo). */
export function weekDay(date: Date): number {
  return date.getDay() || 7;
}

/** Lunes de la semana de esa fecha, como "2026-12-14" y en la hora local del teléfono. */
export function weekStart(date: Date): string {
  const monday = date.getDate() - weekDay(date) + 1;
  return isoDate(new Date(date.getFullYear(), date.getMonth(), monday));
}

/** Fecha local como "2026-12-14". */
export function isoDate(date: Date): string {
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${date.getFullYear()}-${month}-${day}`;
}

const MONTHS = 'ene feb mar abr may jun jul ago sep oct nov dic'.split(' ');

/** De lunes a domingo: "14–20 dic 2026" o "28 dic – 3 ene 2027". */
export function weekLabel(startsOn: string): string {
  const [year, month, day] = startsOn.split('-').map(Number);
  const start = new Date(year, month - 1, day);
  const end = new Date(year, month - 1, day + 6);
  const endText = `${end.getDate()} ${MONTHS[end.getMonth()]} ${end.getFullYear()}`;
  return start.getMonth() === end.getMonth()
    ? `${start.getDate()}–${endText}`
    : `${start.getDate()} ${MONTHS[start.getMonth()]} – ${endText}`;
}
