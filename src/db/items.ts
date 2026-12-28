import type { Entry } from '@/domain/entry';
import { cleanName, nameKey } from '@/domain/normalize';
import type { Draft } from '@/domain/review';

import { setMenuEntry } from './menu';
import type { Db } from './types';

export type Item = {
  id: number;
  week_id: number;
  store_id: number;
  product_id: number;
  text: string;
  quantity: string | null;
  checked_at: string | null;
  /** No es null si viene de una semana anterior, en la que quedó sin comprar. */
  carried_from_item_id: number | null;
};

export type StoreSection = { id: number; name: string; is_fixed: number; items: Item[] };

/** Todos los sitios activos, también los vacíos, con sus productos de esa semana. */
export async function getShoppingList(db: Db, weekId: number): Promise<StoreSection[]> {
  const stores = await db.getAllAsync<Omit<StoreSection, 'items'>>(
    `SELECT id, name, is_fixed FROM stores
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
 * una cantidad, la actualiza. Con `keepChecked`, lo ya comprado sigue marcado.
 */
export async function addItem(
  db: Db,
  {
    weekId,
    storeId,
    entry,
    keepChecked = false,
  }: { weekId: number; storeId: number; entry: Entry; keepChecked?: boolean },
): Promise<'added' | 'existing'> {
  const { id: productId, name } = await findOrCreateProduct(db, entry.name, storeId);
  const inserted = await db.runAsync(
    `INSERT INTO items (week_id, store_id, product_id, text, quantity)
     VALUES (?, ?, ?, ?, ?) ON CONFLICT DO NOTHING`,
    [weekId, storeId, productId, name, entry.quantity],
  );
  if (inserted.changes > 0) return 'added';
  await db.runAsync(
    `UPDATE items SET quantity = COALESCE(?, quantity),
       checked_at = CASE WHEN ? THEN checked_at END
     WHERE week_id = ? AND store_id = ? AND product_id = ?`,
    [entry.quantity, keepChecked ? 1 : 0, weekId, storeId, productId],
  );
  return 'existing';
}

/**
 * El producto con ese nombre, o con un nombre antiguo suyo (fusionado o renombrado). Si no hay
 * ninguno, lo crea. Recuerda el sitio, para las sugerencias. Devuelve el nombre que se muestra.
 */
async function findOrCreateProduct(
  db: Db,
  text: string,
  storeId: number,
): Promise<{ id: number; name: string }> {
  const key = nameKey(text);
  if (!key) throw new Error('El producto no tiene nombre');
  const known = await db.getFirstAsync<{ id: number; name: string }>(
    `SELECT id, name FROM products WHERE name_key = ?
     UNION ALL
     SELECT products.id, products.name FROM product_aliases
       JOIN products ON products.id = product_aliases.product_id
     WHERE product_aliases.name_key = ?`,
    [key, key],
  );
  if (known) {
    await db.runAsync('UPDATE products SET last_store_id = ? WHERE id = ?', [storeId, known.id]);
    return known;
  }
  const { lastInsertRowId } = await db.runAsync(
    'INSERT INTO products (name, name_key, last_store_id) VALUES (?, ?, ?)',
    [text, key, storeId],
  );
  return { id: lastInsertRowId, name: text };
}

/**
 * Guarda una foto ya revisada, todo o nada. Se suma a lo que había: fotografiar otra vez la pizarra
 * no duplica productos ni desmarca los comprados.
 */
export async function saveDraft(db: Db, weekId: number, draft: Draft): Promise<void> {
  await db.withTransactionAsync(async () => {
    for (const { name, quantity, storeId } of draft.items) {
      const entry = { name: cleanName(name), quantity: quantity.trim() || null };
      if (nameKey(name)) await addItem(db, { weekId, storeId, entry, keepChecked: true });
    }
    for (const { day, text } of draft.menu) {
      if (text.trim()) await setMenuEntry(db, { weekId, day, text: text.trim() });
    }
  });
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
    `INSERT INTO items
       (id, week_id, store_id, product_id, text, quantity, checked_at, carried_from_item_id)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?) ON CONFLICT DO NOTHING`,
    [
      item.id,
      item.week_id,
      item.store_id,
      item.product_id,
      item.text,
      item.quantity,
      item.checked_at,
      item.carried_from_item_id,
    ],
  );
}
