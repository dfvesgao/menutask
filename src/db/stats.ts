import { productStats, suggestions, type ProductStats, type Purchase } from '@/domain/stats';

import type { Db } from './types';

/** Una fila por producto comprado y semana. Un producto arrastrado cuenta en la semana en que se marcó. */
function getPurchases(db: Db): Promise<Purchase[]> {
  return db.getAllAsync<Purchase>(
    `SELECT DISTINCT products.id AS productId, products.name, products.last_store_id AS storeId,
       weeks.starts_on AS startsOn
     FROM items
     JOIN products ON products.id = items.product_id
     JOIN weeks ON weeks.id = items.week_id
     WHERE items.checked_at IS NOT NULL`,
  );
}

export type StoreTotal = { id: number; name: string; purchases: number };

export type Stats = {
  /** Semanas con al menos una compra. */
  weeks: number;
  purchases: number;
  products: ProductStats[];
  stores: StoreTotal[];
};

export async function getStats(db: Db): Promise<Stats> {
  const totals = await db.getFirstAsync<{ weeks: number; purchases: number }>(
    `SELECT COUNT(DISTINCT week_id) AS weeks, COUNT(*) AS purchases
     FROM items WHERE checked_at IS NOT NULL`,
  );
  const stores = await db.getAllAsync<StoreTotal>(
    `SELECT stores.id, stores.name, COUNT(*) AS purchases
     FROM items JOIN stores ON stores.id = items.store_id
     WHERE items.checked_at IS NOT NULL
     GROUP BY stores.id
     ORDER BY purchases DESC, stores.position`,
  );
  return {
    weeks: totals?.weeks ?? 0,
    purchases: totals?.purchases ?? 0,
    products: productStats(await getPurchases(db)),
    stores,
  };
}

/** "Sueles comprar X" para esa semana, sin lo que ya está en su lista. */
export async function getSuggestions(db: Db, weekId: number): Promise<ProductStats[]> {
  const week = await db.getFirstAsync<{ starts_on: string }>(
    'SELECT starts_on FROM weeks WHERE id = ?',
    [weekId],
  );
  if (!week) return [];
  const inList = await db.getAllAsync<{ product_id: number }>(
    'SELECT product_id FROM items WHERE week_id = ?',
    [weekId],
  );
  return suggestions(
    await getPurchases(db),
    week.starts_on,
    new Set(inList.map((row) => row.product_id)),
  );
}
