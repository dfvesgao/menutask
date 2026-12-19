import { getShoppingList, type StoreSection } from './items';
import { getMenu, type Menu } from './menu';
import type { Db } from './types';

export type PastWeek = { id: number; starts_on: string; total: number; bought: number };

/** Semanas anteriores a ese lunes, de la más reciente a la más antigua. Omite las vacías. */
export async function getPastWeeks(db: Db, currentStartsOn: string): Promise<PastWeek[]> {
  return db.getAllAsync<PastWeek>(
    `SELECT weeks.id, starts_on, COUNT(items.id) AS total, COUNT(items.checked_at) AS bought
     FROM weeks LEFT JOIN items ON items.week_id = weeks.id
     WHERE starts_on < ?
     GROUP BY weeks.id
     HAVING total > 0 OR weeks.id IN (SELECT week_id FROM menu_entries)
     ORDER BY starts_on DESC`,
    [currentStartsOn],
  );
}

export type WeekDetail = { startsOn: string; stores: StoreSection[]; menu: Menu };

/** Lista y menú de una semana, solo con los sitios que tuvieron algo. */
export async function getWeekDetail(db: Db, weekId: number): Promise<WeekDetail | null> {
  const week = await db.getFirstAsync<{ starts_on: string }>(
    'SELECT starts_on FROM weeks WHERE id = ?',
    [weekId],
  );
  if (!week) return null;
  const stores = await getShoppingList(db, weekId);
  return {
    startsOn: week.starts_on,
    stores: stores.filter((store) => store.items.length > 0),
    menu: await getMenu(db, weekId),
  };
}
