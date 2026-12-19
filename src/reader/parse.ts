import { cleanName, nameKey } from '@/domain/normalize';
import { MENU_DAYS } from '@/domain/week';

import { ReaderError, type Reading } from './types';

type Json = Record<string, unknown>;

const asList = (value: unknown): Json[] =>
  Array.isArray(value) ? value.filter((entry) => typeof entry === 'object' && entry !== null) : [];
const asText = (value: unknown): string => (typeof value === 'string' ? value.trim() : '');

/** Convierte el JSON de un modelo en una lectura. No se fía: descarta lo vacío o mal formado. */
export function parseReading(text: string): Reading {
  let json: Json;
  try {
    json = JSON.parse(text);
  } catch {
    throw new ReaderError('invalid');
  }
  if (!Array.isArray(json?.sections) || !Array.isArray(json.menu)) throw new ReaderError('invalid');

  const sections = asList(json.sections).map((section) => ({
    store: cleanName(asText(section.store)),
    items: asList(section.items)
      .map((item) => ({
        name: cleanName(asText(item.name)),
        quantity: asText(item.quantity) || null,
        uncertain: item.uncertain === true,
      }))
      .filter((item) => nameKey(item.name)),
  }));

  const menu = asList(json.menu).flatMap((entry) => {
    const day = MENU_DAYS.find(({ name }) => nameKey(name) === nameKey(asText(entry.day)))?.day;
    const dish = asText(entry.text);
    return day && dish ? [{ day, text: dish, uncertain: entry.uncertain === true }] : [];
  });

  return { sections: sections.filter((section) => section.items.length > 0), menu };
}
