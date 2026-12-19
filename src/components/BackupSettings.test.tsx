import { act, fireEvent, render, screen, waitFor } from '@testing-library/react-native';
import { Alert } from 'react-native';

import { createBackup } from '@/db/backup';
import { addItem } from '@/db/items';
import { migrate } from '@/db/migrations';
import { createTestDb } from '@/db/testing';
import type { Db } from '@/db/types';
import { ensureWeek } from '@/db/weeks';

import { BackupSettings } from './BackupSettings';

let mockDb: Db;
let mockText = '';
const mockWrite = jest.fn();
const mockShare = jest.fn();
jest.mock('expo-sqlite', () => ({ useSQLiteContext: () => mockDb }));
jest.mock('expo-sharing', () => ({ shareAsync: (...args: unknown[]) => mockShare(...args) }));
jest.mock('expo-file-system', () => ({
  Paths: { cache: 'cache' },
  Directory: class {
    exists = false;
    create() {}
  },
  File: class {
    uri: string;
    constructor(_folder: unknown, name: string) {
      this.uri = name;
    }
    write = mockWrite;
    static async pickFileAsync(): Promise<unknown> {
      return { canceled: false, result: { text: async () => mockText } };
    }
  },
}));

async function dbWith(name: string): Promise<Db> {
  const db = createTestDb();
  await migrate(db);
  const weekId = await ensureWeek(db, '2026-12-14');
  await addItem(db, { weekId, storeId: 1, entry: { name, quantity: null } });
  return db;
}
const productNames = async () =>
  (await createBackup(mockDb)).tables.products.map((product) => product.name);

beforeEach(async () => {
  jest.clearAllMocks();
  jest.spyOn(Alert, 'alert').mockImplementation(() => {});
  mockDb = await dbWith('Ramen');
  mockText = JSON.stringify(await createBackup(await dbWith('Piña')));
  await render(<BackupSettings />);
});

const pressAlert = (label: string) =>
  act(async () => {
    const buttons = jest.mocked(Alert.alert).mock.calls[0][2];
    buttons?.find((button) => button.text === label)?.onPress?.();
  });

test('crea el archivo y abre el menú de compartir', async () => {
  await fireEvent.press(screen.getByText('Crear una copia'));
  await waitFor(() => expect(mockShare).toHaveBeenCalledTimes(1));
  expect(mockShare.mock.calls[0][0]).toMatch(/^lista-compra-\d{4}-\d\d-\d\d\.json$/);
  expect(JSON.parse(mockWrite.mock.calls[0][0]).tables.products).toHaveLength(1);
});

test('restaurar pide confirmación y entonces sustituye los datos', async () => {
  await fireEvent.press(screen.getByText('Restaurar una copia'));
  await waitFor(() => expect(Alert.alert).toHaveBeenCalledTimes(1));
  expect(await productNames()).toEqual(['Ramen']);
  await pressAlert('Restaurar');
  await waitFor(() => expect(Alert.alert).toHaveBeenLastCalledWith('Copia restaurada'));
  expect(await productNames()).toEqual(['Piña']);
});

test('cancelar no cambia nada', async () => {
  await fireEvent.press(screen.getByText('Restaurar una copia'));
  await waitFor(() => expect(Alert.alert).toHaveBeenCalledTimes(1));
  await pressAlert('Cancelar');
  expect(await productNames()).toEqual(['Ramen']);
});

test('un archivo que no es una copia se explica', async () => {
  mockText = 'hola';
  await fireEvent.press(screen.getByText('Restaurar una copia'));
  await waitFor(() =>
    expect(Alert.alert).toHaveBeenCalledWith(
      'Copia de seguridad',
      'Ese archivo no es una copia de esta app.',
    ),
  );
});
