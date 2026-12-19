import { useFocusEffect } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useCallback, useState } from 'react';

import {
  addItem,
  deleteItem,
  getShoppingList,
  restoreItem,
  setChecked,
  type Item,
  type StoreSection,
} from '@/db/items';
import { parseEntry } from '@/domain/entry';
import { nameKey } from '@/domain/normalize';

import { showError } from './showError';

/** Aviso breve tras una acción. `undo` la deshace. */
export type Notice = { message: string; undo?: () => void };

/** Lista de una semana y sus acciones. Cada cambio se guarda en SQLite y después se vuelve a leer. */
export function useShoppingList(weekId: number) {
  const db = useSQLiteContext();
  const [stores, setStores] = useState<StoreSection[]>([]);
  const [notice, setNotice] = useState<Notice | null>(null);

  // Al volver a la pantalla, por si la revisión de una foto ha añadido algo.
  useFocusEffect(
    useCallback(() => {
      getShoppingList(db, weekId).then(setStores).catch(showError);
    }, [db, weekId]),
  );

  const change = async (action: () => Promise<Notice | null>) => {
    try {
      const next = await action();
      setStores(await getShoppingList(db, weekId));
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

  return { stores, notice, dismissNotice, add, toggle, remove };
}
