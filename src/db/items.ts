import type { Entry } from '@/domain/entry';
import { nameKey } from '@/domain/normalize';

import type { Db } from './types';

export type Item = {
  id: number;
  week_id: number;
  store_id: number;
  product_id: number;
  text: string;
  quantity: string | null;
  checked_at: string | null;
};

export type StoreSection = { id: number; name: string; items: Item[] };

/** Todos los sitios activos, también los vacíos, con sus productos de esa semana. */
export async function getShoppingList(db: Db, weekId: number): Promise<StoreSection[]> {
  const stores = await db.getAllAsync<{ id: number; name: string }>(
    `SELECT id, name FROM stores
     WHERE archived = 0 OR id IN (SELECT store_id FROM items WHERE week_id = ?)
     ORDER BY is_fixed, position`,
    [weekId],
  );
  const items = await db.getAllAsync<Item>('SELECT * FROM items WHERE week_id = ? ORDER BY id', [
    weekId,
  ]);
  return stores.map((store) => ({
    ...store,
    items: items.filter((item) => item.store_id === store.id),
  }));
}

/**
 * Añade un producto. Si ya estaba en ese sitio no lo duplica: lo deja pendiente y, si se ha escrito
 * una cantidad, la actualiza.
 */
export async function addItem(
  db: Db,
  { weekId, storeId, entry }: { weekId: number; storeId: number; entry: Entry },
): Promise<'added' | 'existing'> {
  const key = nameKey(entry.name);
  if (!key) throw new Error('El producto no tiene nombre');
  await db.runAsync(
    `INSERT INTO products (name, name_key, last_store_id) VALUES (?, ?, ?)
     ON CONFLICT (name_key) DO UPDATE SET last_store_id = excluded.last_store_id`,
    [entry.name, key, storeId],
  );
  const inserted = await db.runAsync(
    `INSERT INTO items (week_id, store_id, product_id, text, quantity)
     SELECT ?, ?, id, ?, ? FROM products WHERE name_key = ?
     ON CONFLICT DO NOTHING`,
    [weekId, storeId, entry.name, entry.quantity, key],
  );
  if (inserted.changes > 0) return 'added';
  await db.runAsync(
    `UPDATE items SET checked_at = NULL, quantity = COALESCE(?, quantity)
     WHERE week_id = ? AND store_id = ?
       AND product_id = (SELECT id FROM products WHERE name_key = ?)`,
    [entry.quantity, weekId, storeId, key],
  );
  return 'existing';
}

/** Marca con la fecha de compra, o desmarca con null. */
export async function setChecked(db: Db, itemId: number, checkedAt: string | null): Promise<void> {
  await db.runAsync('UPDATE items SET checked_at = ? WHERE id = ?', [checkedAt, itemId]);
}

export async function deleteItem(db: Db, itemId: number): Promise<void> {
  await db.runAsync('DELETE FROM items WHERE id = ?', [itemId]);
}

/** Deshace un borrado: vuelve con el mismo id, así que recupera su posición. */
export async function restoreItem(db: Db, item: Item): Promise<void> {
  await db.runAsync(
    `INSERT INTO items (id, week_id, store_id, product_id, text, quantity, checked_at)
     VALUES (?, ?, ?, ?, ?, ?, ?) ON CONFLICT DO NOTHING`,
    [
      item.id,
      item.week_id,
      item.store_id,
      item.product_id,
      item.text,
      item.quantity,
      item.checked_at,
    ],
  );
}
