import type { Db } from './types';

/** Id de la semana que empieza ese lunes. La crea si no existe. */
export async function ensureWeek(db: Db, startsOn: string): Promise<number> {
  await db.runAsync('INSERT INTO weeks (starts_on) VALUES (?) ON CONFLICT DO NOTHING', [startsOn]);
  const week = await db.getFirstAsync<{ id: number }>('SELECT id FROM weeks WHERE starts_on = ?', [
    startsOn,
  ]);
  if (!week) throw new Error(`No se pudo crear la semana ${startsOn}`);
  return week.id;
}
