import { fireEvent, render, screen, waitFor } from '@testing-library/react-native';
import { router } from 'expo-router';

import RevisionScreen from '@/app/revision';
import { addItem, getShoppingList } from '@/db/items';
import { getMenu, setMenuEntry } from '@/db/menu';
import { migrate } from '@/db/migrations';
import { createTestDb } from '@/db/testing';
import type { Db } from '@/db/types';
import { ensureWeek } from '@/db/weeks';
import { weekStart } from '@/domain/week';
import { ReaderError, type Reading } from '@/reader/types';

let mockDb: Db;
const mockDeletePhotoCopies = jest.fn();
const mockRead = jest.fn();
jest.mock('expo-sqlite', () => ({ useSQLiteContext: () => mockDb }));
jest.mock('@/reader', () => ({ getReader: async () => ({ read: mockRead }) }));
jest.mock('@/reader/cleanup', () => ({ deletePhotoCopies: () => mockDeletePhotoCopies() }));
jest.mock('expo-router', () => ({
  router: { back: jest.fn() },
  useLocalSearchParams: () => ({ uri: 'file://foto.jpg', width: '800', height: '600' }),
}));

const READING: Reading = {
  sections: [
    {
      store: 'Fruver',
      items: [
        { name: 'Leche entera', quantity: 'x3', uncertain: false },
        { name: 'Nachos', quantity: null, uncertain: true },
      ],
    },
    { store: 'Éxito', items: [{ name: 'Pan', quantity: null, uncertain: false }] },
  ],
  menu: [{ day: 1, text: 'Sudado pollo', uncertain: false }],
};

let weekId: number;
beforeEach(async () => {
  jest.clearAllMocks();
  mockDb = createTestDb();
  await migrate(mockDb);
  weekId = await ensureWeek(mockDb, weekStart(new Date()));
});

const saved = async () =>
  (await getShoppingList(mockDb, weekId)).flatMap((store) =>
    store.items.map((item) => `${store.name}: ${item.text} ${item.quantity ?? ''}`.trim()),
  );

test('corregir, mover, quitar y guardar', async () => {
  mockRead.mockResolvedValue(READING);
  await setMenuEntry(mockDb, { weekId, day: 1, text: 'Alitas' });
  await addItem(mockDb, { weekId, storeId: 1, entry: { name: 'Ramen', quantity: null } });
  await render(<RevisionScreen />);

  expect(await screen.findByText('Sustituye a «Alitas»')).toBeTruthy();
  expect(screen.getByText('En la pizarra pone «Éxito»')).toBeTruthy();
  expect(await saved()).toEqual(['Supermercado: Ramen']);

  await fireEvent.changeText(screen.getAllByLabelText('Producto dudoso')[0], 'Nachos grandes');
  await fireEvent.press(screen.getByLabelText('Cambiar de sitio Pan'));
  await fireEvent.press(screen.getByLabelText('Mover a Plaza'));
  await fireEvent.press(screen.getByLabelText('Quitar Leche entera'));
  await fireEvent.press(screen.getByText('Guardar'));

  await waitFor(() => expect(router.back).toHaveBeenCalledTimes(1));
  expect(await saved()).toEqual(['Supermercado: Ramen', 'Plaza: Pan', 'Fruver: Nachos grandes']);
  expect(await getMenu(mockDb, weekId)).toEqual({ 1: 'Sudado pollo' });
});

test('descartar no guarda nada', async () => {
  mockRead.mockResolvedValue(READING);
  await render(<RevisionScreen />);
  await fireEvent.press(await screen.findByText('Descartar'));
  expect(router.back).toHaveBeenCalledTimes(1);
  expect(await saved()).toEqual([]);
});

test('explica el error y permite reintentar', async () => {
  mockRead.mockRejectedValueOnce(new ReaderError('offline')).mockResolvedValueOnce(READING);
  await render(<RevisionScreen />);
  expect(await screen.findByText(/No hay conexión/)).toBeTruthy();
  await fireEvent.press(screen.getByText('Reintentar'));
  expect(await screen.findByText('Guardar')).toBeTruthy();
});

test('borra las copias de la foto al salir, no al reintentar', async () => {
  mockRead.mockRejectedValueOnce(new ReaderError('timeout')).mockResolvedValueOnce(READING);
  await render(<RevisionScreen />);
  await fireEvent.press(await screen.findByText('Reintentar'));
  await screen.findByText('Guardar');
  expect(mockDeletePhotoCopies).not.toHaveBeenCalled();
  await screen.unmount();
  expect(mockDeletePhotoCopies).toHaveBeenCalledTimes(1);
});

test('avisa si la foto no tiene nada', async () => {
  mockRead.mockResolvedValue({ sections: [], menu: [] });
  await render(<RevisionScreen />);
  expect(await screen.findByText(/No he encontrado nada/)).toBeTruthy();
});
