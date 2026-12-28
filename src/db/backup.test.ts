import { createBackup, parseBackup, restoreBackup } from './backup';
import { addItem, getShoppingList, setChecked } from './items';
import { getMenu, setMenuEntry } from './menu';
import { migrate, migrations } from './migrations';
import { renameProduct } from './products';
import { createTestDb } from './testing';
import type { Db } from './types';
import { ensureWeek } from './weeks';

async function emptyDb(): Promise<Db> {
  const db = createTestDb();
  await migrate(db);
  return db;
}

/** Dos semanas, con algo comprado, algo pendiente que pasa a la segunda y menú. */
async function filledDb(): Promise<Db> {
  const db = await emptyDb();
  const weekId = await ensureWeek(db, '2026-12-14');
  await addItem(db, { weekId, storeId: 1, entry: { name: 'Piña', quantity: 'x2' } });
  await addItem(db, { weekId, storeId: 3, entry: { name: 'Leche', quantity: null } });
  await setChecked(db, (await getShoppingList(db, weekId))[2].items[0].id, '2026-12-19');
  await setMenuEntry(db, { weekId, day: 2, text: 'Sudado' });
  await renameProduct(db, 2, 'Leche entera');
  await ensureWeek(db, '2026-12-21');
  return db;
}

const asText = async (db: Db) => JSON.stringify(await createBackup(db));
const tablesOf = async (db: Db) => (await createBackup(db)).tables;

beforeEach(() => {
  jest.spyOn(console, 'error').mockImplementation(() => {});
});
afterEach(() => jest.restoreAllMocks());

test('la copia incluye todas las columnas de todas las tablas', async () => {
  const db = await filledDb();
  const { tables } = await createBackup(db);
  const names = await db.getAllAsync<{ name: string }>(
    "SELECT name FROM sqlite_master WHERE type = 'table' AND name NOT LIKE 'sqlite_%'",
  );
  expect(Object.keys(tables).sort()).toEqual(names.map(({ name }) => name).sort());
  for (const [table, rows] of Object.entries(tables)) {
    const columns = await db.getAllAsync<{ name: string }>(`PRAGMA table_info(${table})`);
    expect(Object.keys(rows[0]).sort()).toEqual(columns.map(({ name }) => name).sort());
  }
});

test('restaurar en otro teléfono deja lo mismo y sustituye lo que había', async () => {
  const source = await filledDb();
  const target = await emptyDb();
  const weekId = await ensureWeek(target, '2026-11-02');
  await addItem(target, { weekId, storeId: 5, entry: { name: 'Otro', quantity: null } });

  await restoreBackup(target, parseBackup(await asText(source)));
  expect(await tablesOf(target)).toEqual(await tablesOf(source));

  const restored = await ensureWeek(target, '2026-12-21');
  expect((await getShoppingList(target, restored))[0].items[0]).toMatchObject({
    text: 'Piña',
    quantity: 'x2',
  });
  expect(await getMenu(target, await ensureWeek(target, '2026-12-14'))).toEqual({ 2: 'Sudado' });
});

test('una copia de la versión anterior también sirve', async () => {
  const backup = await createBackup(await filledDb());
  for (const item of backup.tables.items) delete item.carried_from_item_id;
  const target = await emptyDb();
  await restoreBackup(target, parseBackup(JSON.stringify({ ...backup, version: 1 })));
  const { items } = await tablesOf(target);
  expect(items).toHaveLength(3);
  expect(items.every((item) => item.carried_from_item_id === null)).toBe(true);
});

test('una copia sin alias, de antes de la versión 3, también sirve', async () => {
  const backup = await createBackup(await filledDb());
  const { product_aliases: _, ...tables } = backup.tables;
  const target = await emptyDb();
  await restoreBackup(target, parseBackup(JSON.stringify({ ...backup, version: 2, tables })));
  expect((await tablesOf(target)).product_aliases).toEqual([]);
});

test.each([
  ['texto cualquiera', 'hola', /no es una copia/],
  ['otro JSON', '{"app":"otra"}', /no es una copia/],
  ['null', 'null', /no es una copia/],
  ['sin tablas', '{"app":"lista-compra","version":1}', /dañada/],
  [
    'versión más nueva',
    JSON.stringify({ app: 'lista-compra', version: migrations.length + 1 }),
    /más nueva/,
  ],
])('rechaza %s', (_, text, message) => {
  expect(() => parseBackup(text)).toThrow(message);
});

test('si la copia tiene referencias rotas, los datos no cambian', async () => {
  const backup = await createBackup(await filledDb());
  backup.tables.items[0].store_id = 99;
  const target = await filledDb();
  const before = await tablesOf(target);
  await expect(restoreBackup(target, backup)).rejects.toThrow(/siguen como estaban/);
  expect(await tablesOf(target)).toEqual(before);
});
