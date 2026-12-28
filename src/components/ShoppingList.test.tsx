import { act, fireEvent, render, screen } from '@testing-library/react-native';

import { migrate } from '@/db/migrations';
import { createTestDb } from '@/db/testing';
import type { Db } from '@/db/types';
import { ensureWeek } from '@/db/weeks';

import { ShoppingList } from './ShoppingList';

let mockDb: Db;
jest.mock('expo-sqlite', () => ({ useSQLiteContext: () => mockDb }));
jest.mock('expo-router', () => ({
  router: { push: jest.fn() },
  useFocusEffect: (effect: () => void) =>
    jest.requireActual<typeof import('react')>('react').useEffect(effect, [effect]),
}));

beforeEach(async () => {
  mockDb = createTestDb();
  await migrate(mockDb);
  await render(<ShoppingList weekId={await ensureWeek(mockDb, '2026-12-14')} />);
  await screen.findByLabelText('Escribir en Supermercado');
});

async function write(text: string) {
  await fireEvent.changeText(screen.getByLabelText('Producto'), text);
  await fireEvent(screen.getByLabelText('Producto'), 'submitEditing');
}

test('señala lo que viene de la semana anterior', async () => {
  await write('Ramen');
  await screen.findByLabelText('Ramen');
  await screen.unmount();
  await render(<ShoppingList weekId={await ensureWeek(mockDb, '2026-12-21')} />);
  expect(await screen.findByLabelText('Ramen, Pendiente de antes')).not.toBeChecked();
});

test('añade en el sitio elegido y vacía la casilla', async () => {
  await fireEvent.press(screen.getByLabelText('Añadir en Fruver'));
  await write('Leche entera x3');
  expect(await screen.findByLabelText('Leche entera, x3')).not.toBeChecked();
  expect(screen.getByText('0/1')).toBeTruthy();
  expect(screen.getByLabelText('Producto').props.value).toBe('');
});

test('marcar y deshacer', async () => {
  await write('Ramen');
  await fireEvent.press(await screen.findByLabelText('Ramen'));
  expect(await screen.findByText('Ramen comprado')).toBeTruthy();
  expect(screen.getByLabelText('Ramen')).toBeChecked();
  await fireEvent.press(screen.getByText('Deshacer'));
  expect(await screen.findByText('0/1')).toBeTruthy();
  expect(screen.getByLabelText('Ramen')).not.toBeChecked();
  expect(screen.queryByText('Deshacer')).toBeNull();
});

test('borrar y deshacer', async () => {
  await write('Ramen');
  await fireEvent.press(await screen.findByLabelText('Borrar Ramen'));
  expect(await screen.findByText('Ramen borrado')).toBeTruthy();
  expect(screen.queryByLabelText('Ramen')).toBeNull();
  await fireEvent.press(screen.getByText('Deshacer'));
  expect(await screen.findByLabelText('Ramen')).toBeTruthy();
});

test('avisa si ya estaba, y no añade texto vacío', async () => {
  await write('Piña');
  await screen.findByLabelText('Piña');
  await write(' . ');
  await write('pina');
  expect(await screen.findByText('pina ya estaba en la lista')).toBeTruthy();
  expect(screen.getAllByRole('checkbox')).toHaveLength(1);
});

test('el aviso desaparece solo', async () => {
  await write('Ramen');
  const row = await screen.findByLabelText('Ramen');
  jest.useFakeTimers();
  try {
    await fireEvent.press(row);
    await act(async () => {
      await jest.advanceTimersByTimeAsync(5100);
    });
    expect(screen.getByLabelText('Ramen')).toBeChecked();
    expect(screen.queryByText('Ramen comprado')).toBeNull();
  } finally {
    jest.useRealTimers();
  }
});
