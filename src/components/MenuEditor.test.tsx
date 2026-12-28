import { fireEvent, render, screen } from '@testing-library/react-native';

import ListaScreen from '@/app/(tabs)/index';
import { MenuEditor } from '@/components/MenuEditor';
import { migrate } from '@/db/migrations';
import { createTestDb } from '@/db/testing';
import type { Db } from '@/db/types';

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
  await render(<ListaScreen />);
  await fireEvent.press(await screen.findByText('Menú'));
});

// Tiene que ser el primer test del archivo: el tutorial se ofrece una sola vez por arranque.
test('la primera vez abre el tutorial; el botón ? también', async () => {
  const { router } = jest.requireMock<{ router: { push: jest.Mock } }>('expo-router');
  expect(router.push).toHaveBeenCalledWith('/ayuda');
  router.push.mockClear();
  await fireEvent.press(screen.getByLabelText('Ayuda: cómo funciona la app'));
  expect(router.push).toHaveBeenCalledWith('/ayuda');
});

test('muestra de lunes a sábado', async () => {
  await screen.findByLabelText('Menú del lunes');
  expect(screen.getByLabelText('Menú del sábado')).toBeTruthy();
  expect(screen.queryByLabelText('Menú del domingo')).toBeNull();
});

test('destaca el día de hoy', async () => {
  await screen.unmount();
  await render(<MenuEditor weekId={1} today={3} />);
  expect(await screen.findByText('Miércoles · hoy')).toBeTruthy();
  expect(screen.getAllByText(/hoy/)).toHaveLength(1);
});

test('lo escrito sigue ahí al cambiar a Compra y volver', async () => {
  await fireEvent.changeText(await screen.findByLabelText('Menú del martes'), 'Sudado');
  await fireEvent.changeText(screen.getByLabelText('Menú del martes'), 'Sudado pollo');
  await fireEvent.press(screen.getByText('Compra'));
  expect(await screen.findByLabelText('Producto')).toBeTruthy();
  await fireEvent.press(screen.getByText('Menú'));
  expect((await screen.findByLabelText('Menú del martes')).props.value).toBe('Sudado pollo');
  expect(screen.getByLabelText('Menú del lunes').props.value).toBe('');
});
