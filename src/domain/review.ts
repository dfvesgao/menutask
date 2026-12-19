import type { Reading } from '@/reader/types';

import { nameKey } from './normalize';

export type DraftItem = {
  key: string;
  storeId: number;
  name: string;
  quantity: string;
  uncertain: boolean;
  /** Título leído en la pizarra cuando no es ninguno de los sitios guardados. */
  unknownStore: string | null;
};
export type DraftMenuDay = {
  day: number;
  text: string;
  uncertain: boolean;
  /** Lo que ya había ese día, si se va a sustituir por algo distinto. */
  replaces: string | null;
};
export type Draft = { items: DraftItem[]; menu: DraftMenuDay[] };

type Context = {
  stores: { id: number; name: string }[];
  /** Destino de los productos de un sitio desconocido ("Otros"). */
  fallbackStoreId: number;
  menu: Record<number, string>;
};

/** Prepara lo leído para revisarlo: une los sitios con los guardados y señala lo dudoso. */
export function buildDraft(reading: Reading, { stores, fallbackStoreId, menu }: Context): Draft {
  const items = reading.sections.flatMap((section, sectionIndex) => {
    const store = stores.find(({ name }) => nameKey(name) === nameKey(section.store));
    return section.items.map((item, index) => ({
      key: `${sectionIndex}-${index}`,
      storeId: store?.id ?? fallbackStoreId,
      name: item.name,
      quantity: item.quantity ?? '',
      uncertain: item.uncertain || !store,
      unknownStore: store ? null : section.store,
    }));
  });
  return {
    items,
    menu: reading.menu.map((entry) => {
      const current = menu[entry.day];
      const changes = current && nameKey(current) !== nameKey(entry.text);
      return { ...entry, replaces: changes ? current : null };
    }),
  };
}
