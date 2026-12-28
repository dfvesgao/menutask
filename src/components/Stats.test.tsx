import { fireEvent, render, screen } from '@testing-library/react-native';

import EstadisticasScreen from '@/app/(tabs)/estadisticas';
import { addItem, getShoppingList, setChecked } from '@/db/items';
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
});

/** Compra esos productos en Fruver la semana que empieza ese lunes. */
async function buy(startsOn: string, names: string[]) {
  const weekId = await ensureWeek(mockDb, startsOn);
  for (const name of names) {
    await addItem(mockDb, { weekId, storeId: 3, entry: { name, quantity: null } });
  }
  for (const item of (await getShoppingList(mockDb, weekId))[2].items) {
    await setChecked(mockDb, item.id, `${startsOn}T12:00:00Z`);
  }
}

test('sugiere lo que se compra cada semana y lo añade a su sitio con un toque', async () => {
  await buy('2026-12-07', ['Leche', 'Pan']);
  await buy('2026-12-14', ['Leche']);
  await render(<ShoppingList weekId={await ensureWeek(mockDb, '2026-12-21')} />);
  expect(await screen.findByText('Sueles comprar')).toBeTruthy();
  expect(screen.queryByLabelText('Añadir Pan')).toBeNull();
  await fireEvent.press(screen.getByLabelText('Añadir Leche'));
  expect(await screen.findByLabelText('Leche')).not.toBeChecked();
  expect(screen.getByText('0/1')).toBeTruthy();
  expect(screen.queryByText('Sueles comprar')).toBeNull();
});

test('estadísticas: resumen, ranking y sitios', async () => {
  await buy('2026-12-07', ['Leche', 'Pan']);
  await buy('2026-12-14', ['Leche']);
  await render(<EstadisticasScreen />);
  expect(await screen.findByLabelText('2 semanas')).toBeTruthy();
  expect(screen.getByLabelText('3 compras')).toBeTruthy();
  expect(screen.getByLabelText('Leche, Cada semana, 2 semanas')).toBeTruthy();
  expect(screen.getByLabelText('Pan, Una vez, 1 semana')).toBeTruthy();
  expect(screen.getByLabelText('Fruver, 3 compras')).toBeTruthy();
});

test('estadísticas sin compras lo explica', async () => {
  await render(<EstadisticasScreen />);
  expect(await screen.findByText(/cuando marques algo/)).toBeTruthy();
});
