import { cleanName, nameKey } from '@/domain/normalize';

import type { Db } from './types';

export type Store = { id: number; name: string; is_fixed: number; archived: number };

/** Error con un mensaje que se puede enseñar tal cual. */
export class CatalogError extends Error {}

/** Todos los sitios: primero los activos en su orden, después "Otros" y al final los archivados. */
export function getStores(db: Db): Promise<Store[]> {
  return db.getAllAsync<Store>(
    'SELECT id, name, is_fixed, archived FROM stores ORDER BY archived, is_fixed, position',
  );
}

function validName(text: string): { name: string; key: string } {
  const name = cleanName(text);
  if (!nameKey(name)) throw new CatalogError('Escribe un nombre.');
  return { name, key: nameKey(name) };
}

/** Añade un sitio al final. Si ya existía archivado, lo recupera. */
export async function addStore(db: Db, text: string): Promise<void> {
  const { name, key } = validName(text);
  const existing = await db.getFirstAsync<Store>('SELECT * FROM stores WHERE name_key = ?', [key]);
  if (existing && !existing.archived) throw new CatalogError(`${existing.name} ya existe.`);
  const { position } = (await db.getFirstAsync<{ position: number }>(
    'SELECT COALESCE(MAX(position), -1) + 1 AS position FROM stores',
  )) ?? { position: 0 };
  if (existing) {
    await db.runAsync('UPDATE stores SET archived = 0, position = ? WHERE id = ?', [
      position,
      existing.id,
    ]);
  } else {
    await db.runAsync('INSERT INTO stores (name, name_key, position) VALUES (?, ?, ?)', [
      name,
      key,
      position,
    ]);
  }
}

export async function renameStore(db: Db, id: number, text: string): Promise<void> {
  const { name, key } = validName(text);
  const other = await db.getFirstAsync<Store>(
    'SELECT * FROM stores WHERE name_key = ? AND id != ?',
    [key, id],
  );
  if (other) throw new CatalogError(`Ya hay un sitio llamado ${other.name}.`);
  await db.runAsync('UPDATE stores SET name = ?, name_key = ? WHERE id = ?', [name, key, id]);
}

/**
 * Archivar no borra: el sitio deja de salir en la lista y en las sugerencias, pero el historial y las
 * estadísticas lo conservan. "Otros" no se puede archivar.
 */
export async function setArchived(db: Db, id: number, archived: boolean): Promise<void> {
  await db.runAsync('UPDATE stores SET archived = ? WHERE id = ? AND is_fixed = 0', [
    archived ? 1 : 0,
    id,
  ]);
}

/** Cambia un sitio activo por su vecino de arriba (-1) o de abajo (+1). */
export async function moveStore(db: Db, id: number, direction: -1 | 1): Promise<void> {
  const active = await db.getAllAsync<{ id: number; position: number }>(
    'SELECT id, position FROM stores WHERE archived = 0 AND is_fixed = 0 ORDER BY position',
  );
  const index = active.findIndex((store) => store.id === id);
  const neighbour = active[index + direction];
  if (index < 0 || !neighbour) return;
  await db.withTransactionAsync(async () => {
    await db.runAsync('UPDATE stores SET position = ? WHERE id = ?', [neighbour.position, id]);
    await db.runAsync('UPDATE stores SET position = ? WHERE id = ?', [
      active[index].position,
      neighbour.id,
    ]);
  });
}
