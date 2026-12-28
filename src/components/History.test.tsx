import { fireEvent, render, screen } from '@testing-library/react-native';
import { router } from 'expo-router';

import HistorialScreen from '@/app/(tabs)/historial';
import SemanaScreen from '@/app/semana/[id]';
import { addItem, getShoppingList, setChecked } from '@/db/items';
import { setMenuEntry } from '@/db/menu';
import { migrate } from '@/db/migrations';
import { createTestDb } from '@/db/testing';
import type { Db } from '@/db/types';
import { ensureWeek } from '@/db/weeks';
import { weekStart } from '@/domain/week';

let mockDb: Db;
let mockId = '';
jest.mock('expo-sqlite', () => ({ useSQLiteContext: () => mockDb }));
jest.mock('expo-router', () => ({
  router: { push: jest.fn(), back: jest.fn() },
  useLocalSearchParams: () => ({ id: mockId }),
  useFocusEffect: (effect: () => void) =>
    jest.requireActual<typeof import('react')>('react').useEffect(effect, [effect]),
}));

beforeEach(async () => {
  jest.clearAllMocks();
  mockDb = createTestDb();
  await migrate(mockDb);
});

const add = (weekId: number, name: string, quantity: string | null = null) =>
  addItem(mockDb, { weekId, storeId: 1, entry: { name, quantity } });

test('lista las semanas anteriores, sin la actual ni las vacías', async () => {
  await ensureWeek(mockDb, '2025-01-06');
  const older = await ensureWeek(mockDb, '2025-01-13');
  await setMenuEntry(mockDb, { weekId: older, day: 1, text: 'Sudado' });
  const newer = await ensureWeek(mockDb, '2025-01-20');
  await add(newer, 'Ramen');
  await add(newer, 'Alas');
  await setChecked(mockDb, (await getShoppingList(mockDb, newer))[0].items[0].id, '2025-01-25');
  await ensureWeek(mockDb, weekStart(new Date()));

  await render(<HistorialScreen />);
  expect((await screen.findAllByText(/2025/)).map((node) => node.props.children)).toEqual([
    '20–26 ene 2025',
    '13–19 ene 2025',
  ]);
  expect(screen.getByText('1 de 2 comprados')).toBeTruthy();
  expect(screen.getByText('Solo menú')).toBeTruthy();

  await fireEvent.press(screen.getByText('20–26 ene 2025'));
  expect(router.push).toHaveBeenCalledWith({
    pathname: '/semana/[id]',
    params: { id: String(newer) },
  });
});

test('sin semanas anteriores lo explica', async () => {
  await render(<HistorialScreen />);
  expect(await screen.findByText(/próximo lunes/)).toBeTruthy();
});

test('una semana muestra lo comprado, lo que faltó y el menú', async () => {
  const weekId = await ensureWeek(mockDb, '2025-01-20');
  mockId = String(weekId);
  await add(weekId, 'Ramen', 'x3');
  await add(weekId, 'Alas');
  await setChecked(mockDb, (await getShoppingList(mockDb, weekId))[0].items[0].id, '2025-01-25');
  await setMenuEntry(mockDb, { weekId, day: 3, text: 'Verduras wok' });

  await render(<SemanaScreen />);
  expect(await screen.findByText('20–26 ene 2025')).toBeTruthy();
  expect(screen.getByLabelText('Ramen, comprado')).toBeTruthy();
  expect(screen.getByLabelText('Alas, sin comprar')).toBeTruthy();
  expect(screen.getByText('Verduras wok')).toBeTruthy();
  expect(screen.queryByText('Plaza')).toBeNull();
  expect(screen.queryByText('Lunes')).toBeNull();
});
