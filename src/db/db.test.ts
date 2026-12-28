import { addItem, deleteItem, getShoppingList, restoreItem, saveDraft, setChecked } from './items';
import { getMenu, setMenuEntry } from './menu';
import { migrate, migrations } from './migrations';
import { createTestDb } from './testing';
import type { Db } from './types';
import { ensureWeek } from './weeks';

let db: Db;
let weekId: number;

beforeEach(async () => {
  db = createTestDb();
  await migrate(db);
  weekId = await ensureWeek(db, '2026-12-14');
});

const add = (storeId: number, name: string, quantity: string | null = null) =>
  addItem(db, { weekId, storeId, entry: { name, quantity } });

async function storeItems(index: number) {
  return (await getShoppingList(db, weekId))[index].items;
}

test('crea los siete sitios en orden, y repetir la migración no los duplica', async () => {
  await migrate(db);
  const names = (await getShoppingList(db, weekId)).map((store) => store.name);
  expect(names).toEqual(['Supermercado', 'Plaza', 'Fruver', 'Carnicería', 'Panadería', 'Droguería', 'Otros']);
});

test('la misma semana se reutiliza', async () => {
  expect(await ensureWeek(db, '2026-12-14')).toBe(weekId);
  expect(await ensureWeek(db, '2026-12-21')).not.toBe(weekId);
});

test('no duplica un producto en el mismo sitio, pero sí lo admite en otro', async () => {
  expect(await add(1, 'Piña')).toBe('added');
  expect(await add(1, 'pina')).toBe('existing');
  expect(await add(2, 'Piña')).toBe('added');
  expect((await storeItems(0)).map((item) => item.text)).toEqual(['Piña']);
  expect((await storeItems(1))[0].product_id).toBe((await storeItems(0))[0].product_id);
});

test('volver a añadir un producto comprado lo deja pendiente y conserva su cantidad', async () => {
  await add(3, 'Leche', 'x3');
  await setChecked(db, (await storeItems(2))[0].id, '2026-12-19T10:00:00.000Z');
  await add(3, 'leche');
  expect((await storeItems(2))[0]).toMatchObject({ checked_at: null, quantity: 'x3' });
  await add(3, 'leche', 'x2');
  expect((await storeItems(2))[0].quantity).toBe('x2');
});

test('deshacer un borrado lo devuelve igual y en su sitio', async () => {
  await add(1, 'Ramen');
  await add(1, 'Alas', 'x2');
  await add(1, 'Pan');
  const before = await storeItems(0);
  await setChecked(db, before[1].id, '2026-12-19T10:00:00.000Z');
  const deleted = (await storeItems(0))[1];
  await deleteItem(db, deleted.id);
  expect((await storeItems(0)).map((item) => item.text)).toEqual(['Ramen', 'Pan']);
  await restoreItem(db, deleted);
  expect((await storeItems(0))[1]).toEqual(deleted);
});

test('un sitio inexistente no se acepta', async () => {
  await expect(add(99, 'Ramen')).rejects.toThrow(/FOREIGN KEY/);
});

test('guarda, cambia y vacía el menú de un día', async () => {
  await setMenuEntry(db, { weekId, day: 1, text: 'Sudado' });
  await setMenuEntry(db, { weekId, day: 1, text: 'Sudado pollo' });
  await setMenuEntry(db, { weekId, day: 6, text: 'Alitas' });
  expect(await getMenu(db, weekId)).toEqual({ 1: 'Sudado pollo', 6: 'Alitas' });
  await setMenuEntry(db, { weekId, day: 1, text: ' ' });
  expect(await getMenu(db, weekId)).toEqual({ 6: 'Alitas' });
});

test('guardar dos veces la misma foto no duplica ni desmarca lo comprado', async () => {
  const item = { uncertain: false, unknownStore: null };
  const draft = {
    items: [
      { ...item, key: '0', storeId: 3, name: 'Leche entera', quantity: 'x3' },
      { ...item, key: '1', storeId: 3, name: 'Nachos', quantity: '' },
      { ...item, key: '2', storeId: 3, name: ' ', quantity: '' },
    ],
    menu: [
      { day: 1, text: 'Sudado pollo', uncertain: false, replaces: null },
      { day: 2, text: ' ', uncertain: false, replaces: null },
    ],
  };
  await saveDraft(db, weekId, draft);
  await setChecked(db, (await storeItems(2))[0].id, '2026-12-19T10:00:00.000Z');
  await saveDraft(db, weekId, draft);
  expect(await storeItems(2)).toMatchObject([
    { text: 'Leche entera', quantity: 'x3', checked_at: '2026-12-19T10:00:00.000Z' },
    { text: 'Nachos', quantity: null, checked_at: null },
  ]);
  expect(await getMenu(db, weekId)).toEqual({ 1: 'Sudado pollo' });
});

test('si algo falla al guardar una foto, no se guarda nada', async () => {
  const item = { name: 'Ramen', quantity: '', uncertain: false, unknownStore: null };
  const draft = { items: [{ ...item, key: '0', storeId: 1 }, { ...item, key: '1', storeId: 99 }], menu: [] };
  await expect(saveDraft(db, weekId, draft)).rejects.toThrow(/FOREIGN KEY/);
  expect(await storeItems(0)).toEqual([]);
});

describe('semana nueva', () => {
  const list = async (id: number) =>
    (await getShoppingList(db, id)).flatMap((store) =>
      store.items.map((item) => `${store.name}: ${item.text} ${item.quantity ?? ''}`.trim()),
    );

  test('copia lo que quedó sin comprar, y la semana vieja no cambia', async () => {
    await add(3, 'Leche', 'x3');
    await add(1, 'Ramen');
    await add(1, 'Alas');
    await setChecked(db, (await storeItems(0))[0].id, '2026-12-19T10:00:00.000Z');
    await setMenuEntry(db, { weekId, day: 1, text: 'Sudado' });
    const next = await ensureWeek(db, '2026-12-21');
    expect(await list(next)).toEqual(['Supermercado: Alas', 'Fruver: Leche x3']);
    expect(await list(weekId)).toEqual(['Supermercado: Ramen', 'Supermercado: Alas', 'Fruver: Leche x3']);
    expect(await getMenu(db, next)).toEqual({});
    const carried = (await getShoppingList(db, next))[0].items[0];
    expect(carried.carried_from_item_id).toBe((await storeItems(0))[1].id);
  });

  test('lo borrado en la semana nueva no vuelve', async () => {
    await add(1, 'Ramen');
    const next = await ensureWeek(db, '2026-12-21');
    await deleteItem(db, (await getShoppingList(db, next))[0].items[0].id);
    expect(await ensureWeek(db, '2026-12-21')).toBe(next);
    expect(await list(next)).toEqual([]);
  });

  test('tras varias semanas sin abrir la app, coge la última usada', async () => {
    await add(1, 'Ramen');
    const january = await ensureWeek(db, '2027-01-11');
    expect(await list(january)).toEqual(['Supermercado: Ramen']);
    expect(await list(await ensureWeek(db, '2027-01-18'))).toEqual(['Supermercado: Ramen']);
  });

  test('pedirla dos veces a la vez la crea una sola vez', async () => {
    await add(1, 'Ramen');
    const [a, b] = await Promise.all([ensureWeek(db, '2026-12-21'), ensureWeek(db, '2026-12-21')]);
    expect(a).toBe(b);
    expect(await list(a)).toEqual(['Supermercado: Ramen']);
  });

  test('deshacer el borrado de algo pendiente conserva de dónde viene', async () => {
    await add(1, 'Ramen');
    const next = await ensureWeek(db, '2026-12-21');
    const item = (await getShoppingList(db, next))[0].items[0];
    await deleteItem(db, item.id);
    await restoreItem(db, item);
    expect((await getShoppingList(db, next))[0].items[0]).toEqual(item);
  });
});

test('actualizar la app desde la primera versión conserva los datos', async () => {
  const old = createTestDb();
  await old.execAsync('PRAGMA foreign_keys = ON');
  await migrations[0](old);
  await old.execAsync(`
    PRAGMA user_version = 1;
    INSERT INTO weeks (id, starts_on) VALUES (1, '2026-12-14');
    INSERT INTO products (id, name, name_key) VALUES (1, 'Leche', 'leche');
    INSERT INTO items (week_id, store_id, product_id, text) VALUES (1, 3, 1, 'Leche');
  `);
  await migrate(old);
  const [item] = (await getShoppingList(old, await ensureWeek(old, '2026-12-14')))[2].items;
  expect(item).toMatchObject({ text: 'Leche', carried_from_item_id: null });
});
