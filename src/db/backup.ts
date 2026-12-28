import { migrations } from './migrations';
import type { Db } from './types';

const APP = 'lista-compra';

/** Qué se copia, en un orden válido para insertar. Una columna nueva debe añadirse también aquí. */
const TABLES = {
  weeks: ['id', 'starts_on'],
  stores: ['id', 'name', 'name_key', 'position', 'is_fixed', 'archived'],
  products: ['id', 'name', 'name_key', 'last_store_id'],
  product_aliases: ['name_key', 'product_id'],
  items: [
    'id',
    'week_id',
    'store_id',
    'product_id',
    'text',
    'quantity',
    'checked_at',
    'carried_from_item_id',
  ],
  menu_entries: ['week_id', 'day', 'text'],
} as const;

type Table = keyof typeof TABLES;
const TABLE_NAMES = Object.keys(TABLES) as Table[];

type Value = string | number | null;
type Row = Record<string, Value>;

export type Backup = {
  app: typeof APP;
  /** Versión de la base de datos, la misma que `PRAGMA user_version`. */
  version: number;
  createdAt: string;
  tables: Record<Table, Row[]>;
};

/** Error con un mensaje que se puede enseñar tal cual. */
export class BackupError extends Error {}

export async function createBackup(db: Db): Promise<Backup> {
  const tables = {} as Backup['tables'];
  for (const table of TABLE_NAMES) {
    tables[table] = await db.getAllAsync<Row>(`SELECT ${TABLES[table].join(', ')} FROM ${table}`);
  }
  return { app: APP, version: migrations.length, createdAt: new Date().toISOString(), tables };
}

const isRow = (value: unknown): value is Row =>
  typeof value === 'object' &&
  value !== null &&
  Object.values(value).every(
    (entry) => entry === null || typeof entry === 'string' || typeof entry === 'number',
  );

/** Comprueba que el texto es una copia de esta app antes de tocar nada. */
export function parseBackup(text: string): Backup {
  let data: Partial<Backup> | null;
  try {
    data = JSON.parse(text);
  } catch {
    data = null;
  }
  if (data?.app !== APP || typeof data.version !== 'number') {
    throw new BackupError('Ese archivo no es una copia de esta app.');
  }
  if (data.version > migrations.length) {
    throw new BackupError('La copia es de una versión más nueva. Actualiza la app primero.');
  }
  // Las tablas que aún no existían cuando se hizo la copia empiezan vacías.
  const tables = data.tables && Object.assign({ product_aliases: [] }, data.tables);
  const complete = TABLE_NAMES.every(
    (table) => Array.isArray(tables?.[table]) && tables[table].every(isRow),
  );
  if (!complete || !tables?.stores.some((store) => store.is_fixed === 1)) {
    throw new BackupError('La copia está dañada.');
  }
  return { ...data, tables } as Backup;
}

/** Sustituye todos los datos por los de la copia. Si algo falla, se queda todo como estaba. */
export async function restoreBackup(db: Db, backup: Backup): Promise<void> {
  try {
    await db.withTransactionAsync(async () => {
      // Las referencias entre tablas se comprueban al final, con todo ya insertado.
      await db.execAsync('PRAGMA defer_foreign_keys = ON');
      for (const table of [...TABLE_NAMES].reverse()) await db.execAsync(`DELETE FROM ${table}`);
      for (const table of TABLE_NAMES) {
        for (const row of backup.tables[table]) {
          // Una copia antigua puede no tener las columnas nuevas: se quedan con su valor inicial.
          const columns = TABLES[table].filter((column) => row[column] !== undefined);
          await db.runAsync(
            `INSERT INTO ${table} (${columns.join(', ')})
             VALUES (${columns.map(() => '?').join(', ')})`,
            columns.map((column) => row[column]),
          );
        }
      }
    });
  } catch (error) {
    console.error(error);
    throw new BackupError('No se pudo restaurar la copia. Tus datos siguen como estaban.');
  }
}
