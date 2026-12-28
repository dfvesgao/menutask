import { addItem, getShoppingList, setChecked } from './items';
import { migrate } from './migrations';
import { getStats, getSuggestions } from './stats';
import { createTestDb } from './testing';
import type { Db } from './types';
import { ensureWeek } from './weeks';

let db: Db;

beforeEach(async () => {
  db = createTestDb();
  await migrate(db);
});

/** Apunta productos en una semana y marca como comprados los que se indiquen. */
async function week(startsOn: string, storeId: number, names: string[], bought: string[]) {
  const weekId = await ensureWeek(db, startsOn);
  for (const name of names) {
    await addItem(db, { weekId, storeId, entry: { name, quantity: null } });
  }
  const items = (await getShoppingList(db, weekId)).flatMap((store) => store.items);
  for (const item of items.filter((item) => bought.includes(item.text))) {
    await setChecked(db, item.id, `${startsOn}T12:00:00Z`);
  }
  return weekId;
}

test('cuenta lo comprado, no lo apuntado, y un arrastrado solo donde se compró', async () => {
  await week('2026-12-07', 3, ['Leche', 'Pan'], ['Leche']);
  // Pan pasa a la semana siguiente sin comprar y allí se compra.
  await week('2026-12-14', 3, ['Leche'], ['Leche', 'Pan']);
  const stats = await getStats(db);
  expect(stats.weeks).toBe(2);
  expect(stats.purchases).toBe(3);
  expect(stats.products.map(({ name, weeks }) => [name, weeks])).toEqual([
    ['Leche', 2],
    ['Pan', 1],
  ]);
  expect(stats.stores).toEqual([{ id: 3, name: 'Fruver', purchases: 3 }]);
});

test('sin compras, todo a cero', async () => {
  await week('2026-12-07', 1, ['Leche'], []);
  expect(await getStats(db)).toEqual({ weeks: 0, purchases: 0, products: [], stores: [] });
});

test('sugiere lo de cada semana que aún no está en la lista nueva', async () => {
  await week('2026-12-07', 2, ['Leche', 'Arroz'], ['Leche', 'Arroz']);
  await week('2026-12-14', 2, ['Leche', 'Café'], ['Leche', 'Café']);
  const current = await week('2026-12-21', 2, [], []);
  expect((await getSuggestions(db, current)).map(({ name, storeId }) => [name, storeId])).toEqual([
    ['Leche', 2],
  ]);
  await addItem(db, { weekId: current, storeId: 2, entry: { name: 'leche', quantity: null } });
  expect(await getSuggestions(db, current)).toEqual([]);
});
