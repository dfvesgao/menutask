import { fireEvent, render, screen } from '@testing-library/react-native';
import { Alert } from 'react-native';

import ProductosScreen from '@/app/productos';
import SitiosScreen from '@/app/sitios';
import { addItem, getShoppingList } from '@/db/items';
import { migrate } from '@/db/migrations';
import { getStores } from '@/db/stores';
import { createTestDb } from '@/db/testing';
import type { Db } from '@/db/types';
import { ensureWeek } from '@/db/weeks';

let mockDb: Db;
jest.mock('expo-sqlite', () => ({ useSQLiteContext: () => mockDb }));
jest.mock('expo-router', () => ({ router: { back: jest.fn() } }));

beforeEach(async () => {
  mockDb = createTestDb();
  await migrate(mockDb);
});
afterEach(() => jest.restoreAllMocks());

/** Pulsa el botón del diálogo que tenga ese texto. */
function answerAlert(text: string) {
  jest.spyOn(Alert, 'alert').mockImplementation((_title, _message, buttons) => {
    buttons?.find((button) => button.text === text)?.onPress?.();
  });
}

const storeNames = async (archived: number) =>
  (await getStores(mockDb)).filter((store) => store.archived === archived).map(({ name }) => name);

test('sitios: renombrar, ordenar, archivar y añadir', async () => {
  await render(<SitiosScreen />);
  const plaza = await screen.findByLabelText('Nombre de Plaza');
  await fireEvent(plaza, 'endEditing', { nativeEvent: { text: 'Plaza Centro' } });
  await fireEvent.press(await screen.findByLabelText('Subir Plaza Centro'));
  await fireEvent.press(await screen.findByLabelText('Archivar Fruver'));
  await fireEvent.changeText(screen.getByLabelText('Nombre del sitio nuevo'), 'Licorera');
  await fireEvent.press(screen.getByText('Añadir'));
  await screen.findByLabelText('Nombre de Licorera');
  expect(screen.getByLabelText('Nombre del sitio nuevo').props.value).toBe('');
  expect(await storeNames(0)).toEqual([
    'Plaza Centro',
    'Supermercado',
    'Carnicería',
    'Panadería',
    'Droguería',
    'Licorera',
    'Otros',
  ]);
  expect(await storeNames(1)).toEqual(['Fruver']);
  await fireEvent.press(screen.getByLabelText('Recuperar Fruver'));
  await screen.findByLabelText('Nombre de Fruver');
  expect(screen.getByLabelText('Subir Plaza Centro')).toBeDisabled();
});

test('sitios: un nombre repetido se explica y no se guarda', async () => {
  answerAlert('OK');
  await render(<SitiosScreen />);
  await fireEvent(await screen.findByLabelText('Nombre de Plaza'), 'endEditing', {
    nativeEvent: { text: 'fruver' },
  });
  expect(Alert.alert).toHaveBeenCalledWith('No se puede', 'Ya hay un sitio llamado Fruver.');
  expect(await storeNames(0)).toContain('Plaza');
});

test('productos: buscar, fusionar y renombrar', async () => {
  const weekId = await ensureWeek(mockDb, '2026-12-14');
  for (const name of ['Tomate', 'Tomates', 'Leche']) {
    await addItem(mockDb, { weekId, storeId: 1, entry: { name, quantity: null } });
  }
  answerAlert('Unir');
  await render(<ProductosScreen />);
  await fireEvent.changeText(screen.getByLabelText('Buscar producto'), 'toma');
  await screen.findByLabelText('Tomates');
  expect(screen.queryByLabelText('Leche')).toBeNull();

  await fireEvent.press(screen.getByLabelText('Tomates'));
  await fireEvent.press(screen.getByText('Fusionar con…'));
  await fireEvent.press(screen.getByLabelText('Tomate'));
  await screen.findByLabelText('Buscar producto');
  expect(screen.queryByLabelText('Tomates')).toBeNull();
  expect((await getShoppingList(mockDb, weekId))[0].items.map((item) => item.text)).toEqual([
    'Tomate',
    'Leche',
  ]);

  await fireEvent.press(screen.getByLabelText('Tomate'));
  await fireEvent.changeText(screen.getByLabelText('Nuevo nombre de Tomate'), 'Tomate chonto');
  await fireEvent.press(screen.getByText('Cambiar el nombre'));
  expect(await screen.findByLabelText('Tomate chonto')).toBeTruthy();
});
