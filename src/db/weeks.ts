import type { Db } from './types';

let lastCall: Promise<unknown> = Promise.resolve();

/**
 * Id de la semana que empieza ese lunes. Si no existe la crea, con lo que quedó sin comprar.
 * Las llamadas van en cola: dos a la vez no pueden crear la misma semana.
 */
export function ensureWeek(db: Db, startsOn: string): Promise<number> {
  const call = lastCall.catch(() => {}).then(() => findOrCreateWeek(db, startsOn));
  lastCall = call;
  return call;
}

async function findOrCreateWeek(db: Db, startsOn: string): Promise<number> {
  const existing = await findWeek(db, startsOn);
  if (existing !== null) return existing;

  await db.withTransactionAsync(async () => {
    const { lastInsertRowId } = await db.runAsync('INSERT INTO weeks (starts_on) VALUES (?)', [
      startsOn,
    ]);
    // La última semana usada puede no ser la anterior, si la app pasó un tiempo sin abrirse.
    await db.runAsync(
      `INSERT INTO items (week_id, store_id, product_id, text, quantity, carried_from_item_id)
       SELECT ?, store_id, product_id, text, quantity, id FROM items
       WHERE checked_at IS NULL
         AND week_id = (SELECT id FROM weeks WHERE starts_on < ? ORDER BY starts_on DESC LIMIT 1)
       ORDER BY id`,
      [lastInsertRowId, startsOn],
    );
  });
  const created = await findWeek(db, startsOn);
  if (created === null) throw new Error(`No se pudo crear la semana ${startsOn}`);
  return created;
}

async function findWeek(db: Db, startsOn: string): Promise<number | null> {
  const week = await db.getFirstAsync<{ id: number }>('SELECT id FROM weeks WHERE starts_on = ?', [
    startsOn,
  ]);
  return week?.id ?? null;
}
