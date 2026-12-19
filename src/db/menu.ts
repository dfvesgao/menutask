import type { Db } from './types';

/** Texto de cada día (1 = lunes … 6 = sábado). Los días sin menú no aparecen. */
export type Menu = Record<number, string>;

export async function getMenu(db: Db, weekId: number): Promise<Menu> {
  const rows = await db.getAllAsync<{ day: number; text: string }>(
    'SELECT day, text FROM menu_entries WHERE week_id = ?',
    [weekId],
  );
  return Object.fromEntries(rows.map((row) => [row.day, row.text]));
}

export async function setMenuEntry(
  db: Db,
  { weekId, day, text }: { weekId: number; day: number; text: string },
): Promise<void> {
  if (!text.trim()) {
    await db.runAsync('DELETE FROM menu_entries WHERE week_id = ? AND day = ?', [weekId, day]);
    return;
  }
  await db.runAsync(
    `INSERT INTO menu_entries (week_id, day, text) VALUES (?, ?, ?)
     ON CONFLICT (week_id, day) DO UPDATE SET text = excluded.text`,
    [weekId, day, text],
  );
}
