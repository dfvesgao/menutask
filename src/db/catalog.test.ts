import { addItem, getShoppingList, setChecked } from './items';
import { migrate } from './migrations';
import { getProducts, mergeProducts, renameProduct } from './products';
import { getStats } from './stats';
import { addStore, getStores, moveStore, renameStore, setArchived } from './stores';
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

const names = async () => (await getShoppingList(db, weekId)).map((store) => store.name);
const add = (storeId: number, name: string, quantity: string | null = null) =>
  addItem(db, { weekId, storeId, entry: { name, quantity } });
const productId = async (name: string) =>
  (await getProducts(db)).find((product) => product.name === name)!.id;

describe('sitios', () => {
  test('añadir va antes de Otros; un nombre repetido se rechaza', async () => {
    await addStore(db, ' Licorera. ');
    expect((await names()).slice(-2)).toEqual(['Licorera', 'Otros']);
    await expect(addStore(db, 'licorera')).rejects.toThrow('Licorera ya existe.');
    await expect(addStore(db, ' . ')).rejects.toThrow('Escribe un nombre.');
  });

  test('renombrar, sin chocar con otro', async () => {
    await renameStore(db, 3, 'Fruver Centro');
    expect(await names()).toContain('Fruver Centro');
    await expect(renameStore(db, 3, 'plaza')).rejects.toThrow('Ya hay un sitio llamado Plaza.');
  });

  test('archivar lo quita de la lista, salvo si esa semana tiene algo; añadirlo lo recupera', async () => {
    await setArchived(db, 2, true);
    expect(await names()).not.toContain('Plaza');
    await add(3, 'Leche');
    await setArchived(db, 3, true);
    expect(await names()).toContain('Fruver');
    await setArchived(db, 7, true);
    expect(await names()).toContain('Otros');
    await addStore(db, 'PLAZA');
    expect((await names()).slice(-2)).toEqual(['Plaza', 'Otros']);
    expect((await getStores(db)).filter((store) => store.archived).map(({ name }) => name)).toEqual(
      ['Fruver'],
    );
  });

  test('mover cambia el orden y no pasa de los extremos', async () => {
    await moveStore(db, 2, -1);
    await moveStore(db, 2, -1);
    await moveStore(db, 6, 1);
    expect(await names()).toEqual([
      'Plaza',
      'Supermercado',
      'Fruver',
      'Carnicería',
      'Panadería',
      'Droguería',
      'Otros',
    ]);
  });
});

describe('productos', () => {
  test('renombrar cambia sus listas y el nombre antiguo sigue llevando a él', async () => {
    await add(1, 'Tomates', '1 kg');
    await renameProduct(db, await productId('Tomates'), 'Tomate');
    expect((await getShoppingList(db, weekId))[0].items[0].text).toBe('Tomate');
    expect(await add(1, 'tomates', '2 kg')).toBe('existing');
    expect((await getShoppingList(db, weekId))[0].items).toMatchObject([
      { text: 'Tomate', quantity: '2 kg' },
    ]);
    await add(1, 'Leche');
    await expect(renameProduct(db, await productId('Leche'), 'tomate')).rejects.toThrow(
      'Ya existe Tomate',
    );
  });

  test('fusionar une listas y estadísticas, y recuerda el nombre', async () => {
    await add(1, 'Tomate');
    await add(1, 'Tomates', '1 kg');
    await add(2, 'Tomates');
    const [tomate, tomates] = [await productId('Tomate'), await productId('Tomates')];
    await setChecked(db, (await getShoppingList(db, weekId))[0].items[1].id, '2026-12-19');
    const next = await ensureWeek(db, '2026-12-21');
    await addItem(db, { weekId: next, storeId: 1, entry: { name: 'Tomates', quantity: null } });
    await setChecked(db, (await getShoppingList(db, next))[0].items.at(-1)!.id, '2026-12-26');

    await mergeProducts(db, tomates, tomate);
    const [supermercado, plaza] = await getShoppingList(db, weekId);
    expect(supermercado.items).toMatchObject([{ text: 'Tomate', quantity: '1 kg' }]);
    expect(supermercado.items[0].checked_at).toBe('2026-12-19');
    expect(plaza.items).toMatchObject([{ text: 'Tomate', product_id: tomate }]);
    expect((await getProducts(db)).map(({ name, weeks }) => [name, weeks])).toEqual([
      ['Tomate', 2],
    ]);
    expect((await getStats(db)).products).toMatchObject([{ name: 'Tomate', weeks: 2 }]);
    await add(3, 'TOMATES');
    expect((await getShoppingList(db, weekId))[2].items[0].product_id).toBe(tomate);
  });

  test('fusionar dos veces deja los dos nombres antiguos en el último', async () => {
    await add(1, 'Tomate');
    await add(2, 'Tomates');
    await add(3, 'Jitomate');
    await mergeProducts(db, await productId('Tomates'), await productId('Jitomate'));
    await mergeProducts(db, await productId('Jitomate'), await productId('Tomate'));
    await add(4, 'tomates');
    await add(5, 'jitomate');
    const stores = await getShoppingList(db, weekId);
    expect(stores.slice(0, 5).map((store) => store.items.map((item) => item.text))).toEqual([
      ['Tomate'],
      ['Tomate'],
      ['Tomate'],
      ['Tomate'],
      ['Tomate'],
    ]);
  });
});
