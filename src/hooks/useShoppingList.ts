import { useFocusEffect } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useCallback, useRef, useState } from 'react';

import {
  addItem,
  deleteItem,
  getShoppingList,
  restoreItem,
  setChecked,
  type Item,
  type StoreSection,
} from '@/db/items';
import { getSuggestions } from '@/db/stats';
import { parseEntry } from '@/domain/entry';
import { parseSpoken } from '@/domain/spoken';
import type { ProductStats } from '@/domain/stats';
import { nameKey } from '@/domain/normalize';

import { showError } from './showError';

/** Aviso breve tras una acción. `undo` la deshace. */
export type Notice = { message: string; undo?: () => void };

/** Lista de una semana, sugerencias y sus acciones. Cada cambio se guarda en SQLite y después se vuelve a leer. */
export function useShoppingList(weekId: number) {
  const db = useSQLiteContext();
  const [stores, setStores] = useState<StoreSection[]>([]);
  const [suggested, setSuggested] = useState<ProductStats[]>([]);
  const [notice, setNotice] = useState<Notice | null>(null);

  const load = useCallback(async () => {
    setStores(await getShoppingList(db, weekId));
    setSuggested(await getSuggestions(db, weekId));
  }, [db, weekId]);

  // Al volver a la pantalla, por si la revisión de una foto ha añadido algo.
  useFocusEffect(
    useCallback(() => {
      load().catch(showError);
    }, [load]),
  );

  const change = async (action: () => Promise<Notice | null>) => {
    try {
      const next = await action();
      await load();
      setNotice(next);
    } catch (error) {
      showError(error);
    }
  };

  const add = (storeId: number, text: string) => {
    const entry = parseEntry(text);
    if (!nameKey(entry.name)) return;
    change(async () => {
      const result = await addItem(db, { weekId, storeId, entry });
      return result === 'existing' ? { message: `${entry.name} ya estaba en la lista` } : null;
    });
  };

  /** Añade una sugerencia en su último sitio, o en Otros si ese sitio ya no se usa. */
  const addSuggestion = (product: ProductStats) => {
    const store =
      stores.find((section) => section.id === product.storeId) ??
      stores.find((section) => section.is_fixed);
    if (store) add(store.id, product.name);
  };

  // Las frases dictadas llegan seguidas: se guardan de una en una para saber qué añadió cada una.
  const dictation = useRef<Promise<void>>(Promise.resolve());

  /** Una frase dictada, con uno o varios productos. Deshacer quita los que eran nuevos. */
  const addSpoken = (storeId: number, text: string) => {
    const entries = parseSpoken(text);
    if (entries.length === 0) return;
    const run = () =>
      change(async () => {
        const ids = async () =>
          (await getShoppingList(db, weekId)).flatMap((store) => store.items.map((item) => item.id));
        const before = new Set(await ids());
        for (const entry of entries) await addItem(db, { weekId, storeId, entry });
        const added = (await ids()).filter((id) => !before.has(id));
        return {
          message: `Añadido: ${entries.map((entry) => entry.name).join(', ')}`,
          undo:
            added.length > 0
              ? () =>
                  change(async () => {
                    for (const id of added) await deleteItem(db, id);
                    return null;
                  })
              : undefined,
        };
      });
    dictation.current = dictation.current.then(run);
  };

  const toggle = (item: Item) =>
    change(async () => {
      await setChecked(db, item.id, item.checked_at ? null : new Date().toISOString());
      return {
        message: item.checked_at ? `${item.text} pendiente` : `${item.text} comprado`,
        undo: () =>
          change(async () => {
            await setChecked(db, item.id, item.checked_at);
            return null;
          }),
      };
    });

  const remove = (item: Item) =>
    change(async () => {
      await deleteItem(db, item.id);
      return {
        message: `${item.text} borrado`,
        undo: () =>
          change(async () => {
            await restoreItem(db, item);
            return null;
          }),
      };
    });

  const dismissNotice = useCallback(() => setNotice(null), []);

  return { stores, suggested, notice, dismissNotice, add, addSpoken, addSuggestion, toggle, remove };
}
