import { nameKey } from '@/domain/normalize';

import type { Db } from './types';

/**
 * Sitios con los que empieza una instalación nueva; luego se cambian en Ajustes. Es la única parte de
 * una migración ya publicada que se puede editar: solo se usa al crear la base de datos desde cero.
 */
const INITIAL_STORES = [
  'Supermercado',
  'Plaza',
  'Fruver',
  'Carnicería',
  'Panadería',
  'Droguería',
  'Otros',
];

/**
 * Cada función sube la base de datos una versión. Cuando una ya está en el teléfono no se edita:
 * se añade otra al final.
 */
export const migrations: ((db: Db) => Promise<void>)[] = [
  async (db) => {
    await db.execAsync(`
      CREATE TABLE weeks (
        id INTEGER PRIMARY KEY,
        starts_on TEXT NOT NULL UNIQUE
      );
      CREATE TABLE stores (
        id INTEGER PRIMARY KEY,
        name TEXT NOT NULL,
        name_key TEXT NOT NULL UNIQUE,
        position INTEGER NOT NULL,
        is_fixed INTEGER NOT NULL DEFAULT 0,
        archived INTEGER NOT NULL DEFAULT 0
      );
      CREATE TABLE products (
        id INTEGER PRIMARY KEY,
        name TEXT NOT NULL,
        name_key TEXT NOT NULL UNIQUE,
        last_store_id INTEGER REFERENCES stores(id)
      );
      CREATE TABLE items (
        id INTEGER PRIMARY KEY,
        week_id INTEGER NOT NULL REFERENCES weeks(id),
        store_id INTEGER NOT NULL REFERENCES stores(id),
        product_id INTEGER NOT NULL REFERENCES products(id),
        text TEXT NOT NULL,
        quantity TEXT,
        checked_at TEXT,
        UNIQUE (week_id, store_id, product_id)
      );
      CREATE TABLE menu_entries (
        week_id INTEGER NOT NULL REFERENCES weeks(id),
        day INTEGER NOT NULL CHECK (day BETWEEN 1 AND 6),
        text TEXT NOT NULL,
        PRIMARY KEY (week_id, day)
      );
    `);
    for (const [position, name] of INITIAL_STORES.entries()) {
      await db.runAsync(
        'INSERT INTO stores (name, name_key, position, is_fixed) VALUES (?, ?, ?, ?)',
        [name, nameKey(name), position, name === 'Otros' ? 1 : 0],
      );
    }
  },
  // De qué producto de una semana anterior viene este, si quedó sin comprar.
  async (db) => {
    await db.execAsync(
      'ALTER TABLE items ADD COLUMN carried_from_item_id INTEGER REFERENCES items(id) ON DELETE SET NULL',
    );
  },
  // Nombres antiguos de productos fusionados o renombrados: "tomates" sigue llevando a "Tomate".
  async (db) => {
    await db.execAsync(`
      CREATE TABLE product_aliases (
        name_key TEXT PRIMARY KEY,
        product_id INTEGER NOT NULL REFERENCES products(id) ON DELETE CASCADE
      );
    `);
  },
];

/** Se ejecuta al abrir la app. Aplica solo las migraciones que faltan. */
export async function migrate(db: Db): Promise<void> {
  await db.execAsync('PRAGMA journal_mode = WAL');
  await db.execAsync('PRAGMA foreign_keys = ON');
  const row = await db.getFirstAsync<{ user_version: number }>('PRAGMA user_version');
  for (let version = row?.user_version ?? 0; version < migrations.length; version++) {
    await db.withTransactionAsync(async () => {
      await migrations[version](db);
      await db.execAsync(`PRAGMA user_version = ${version + 1}`);
    });
  }
}
