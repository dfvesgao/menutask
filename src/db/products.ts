import { cleanName, nameKey } from '@/domain/normalize';

import { CatalogError } from './stores';
import type { Db } from './types';

/** `weeks`: en cuántas semanas aparece en la lista. */
export type Product = { id: number; name: string; weeks: number };

/** Productos por nombre. */
export function getProducts(db: Db): Promise<Product[]> {
  return db.getAllAsync<Product>(
    `SELECT products.id, products.name, COUNT(DISTINCT items.week_id) AS weeks
     FROM products LEFT JOIN items ON items.product_id = products.id
     GROUP BY products.id
     ORDER BY products.name_key`,
  );
}

/**
 * Cambia el nombre en el producto y en todas sus listas, también las pasadas. El nombre antiguo
 * queda como alias: escribirlo otra vez lleva a este producto.
 */
export async function renameProduct(db: Db, id: number, text: string): Promise<void> {
  const name = cleanName(text);
  const key = nameKey(name);
  if (!key) throw new CatalogError('Escribe un nombre.');
  const other = await db.getFirstAsync<{ name: string }>(
    'SELECT name FROM products WHERE name_key = ? AND id != ?',
    [key, id],
  );
  if (other) throw new CatalogError(`Ya existe ${other.name}. Para unirlos, usa Fusionar.`);
  await db.withTransactionAsync(async () => {
    await db.runAsync(
      `INSERT INTO product_aliases (name_key, product_id)
       SELECT name_key, id FROM products WHERE id = ? AND name_key != ?
       ON CONFLICT DO UPDATE SET product_id = excluded.product_id`,
      [id, key],
    );
    await db.runAsync('DELETE FROM product_aliases WHERE name_key = ?', [key]);
    await db.runAsync('UPDATE products SET name = ?, name_key = ? WHERE id = ?', [name, key, id]);
    await db.runAsync('UPDATE items SET text = ? WHERE product_id = ?', [name, id]);
  });
}

/**
 * Une `fromId` en `intoId`: sus listas pasan al otro con su nombre, y su nombre queda como alias.
 * Si en una semana estaban los dos en el mismo sitio, queda uno, comprado si lo estaba alguno.
 */
export async function mergeProducts(db: Db, fromId: number, intoId: number): Promise<void> {
  if (fromId === intoId) return;
  await db.withTransactionAsync(async () => {
    await db.runAsync(
      `UPDATE items AS kept SET
         checked_at = COALESCE(kept.checked_at, dropped.checked_at),
         quantity = COALESCE(kept.quantity, dropped.quantity)
       FROM items AS dropped
       WHERE kept.product_id = ? AND dropped.product_id = ?
         AND dropped.week_id = kept.week_id AND dropped.store_id = kept.store_id`,
      [intoId, fromId],
    );
    await db.runAsync(
      `DELETE FROM items WHERE product_id = ? AND EXISTS (
         SELECT 1 FROM items AS kept
         WHERE kept.product_id = ? AND kept.week_id = items.week_id
           AND kept.store_id = items.store_id)`,
      [fromId, intoId],
    );
    await db.runAsync(
      `UPDATE items SET product_id = ?, text = (SELECT name FROM products WHERE id = ?)
       WHERE product_id = ?`,
      [intoId, intoId, fromId],
    );
    await db.runAsync('UPDATE product_aliases SET product_id = ? WHERE product_id = ?', [
      intoId,
      fromId,
    ]);
    await db.runAsync(
      `INSERT INTO product_aliases (name_key, product_id)
       SELECT name_key, ? FROM products WHERE id = ?`,
      [intoId, fromId],
    );
    await db.runAsync('DELETE FROM products WHERE id = ?', [fromId]);
  });
}
