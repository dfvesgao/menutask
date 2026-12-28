import {
  frequencyLabel,
  productStats,
  suggestions,
  usualInterval,
  weekNumber,
  type Purchase,
} from './stats';

const buy = (productId: number, name: string, ...weeks: string[]): Purchase[] =>
  weeks.map((startsOn) => ({ productId, name, storeId: 1, startsOn }));

test('dos lunes seguidos están a una semana, también al cambiar de año', () => {
  expect(weekNumber('2026-12-21') - weekNumber('2026-12-14')).toBe(1);
  expect(weekNumber('2027-01-04') - weekNumber('2026-12-28')).toBe(1);
});

test.each([
  [[1], null],
  [[1, 2, 3], 1],
  [[3, 1, 5], 2],
  [[1, 2, 4, 6, 8], 2],
  [[1, 2, 4], 2],
  [[1, 1, 2], 1],
])('cada cuánto se compra en las semanas %j', (weeks, interval) => {
  expect(usualInterval(weeks)).toBe(interval);
});

test('describe la frecuencia', () => {
  expect(frequencyLabel(1)).toBe('Cada semana');
  expect(frequencyLabel(3)).toBe('Cada 3 semanas');
  expect(frequencyLabel(null)).toBe('Una vez');
});

test('ordena por semanas compradas y cuenta una vez cada semana', () => {
  const stats = productStats([
    ...buy(1, 'Leche', '2026-12-07', '2026-12-14', '2026-12-21'),
    ...buy(2, 'Pan', '2026-12-14', '2026-12-14'),
    ...buy(3, 'Arroz', '2026-12-07', '2026-12-21'),
  ]);
  expect(stats.map(({ name, weeks, interval }) => [name, weeks, interval])).toEqual([
    ['Leche', 3, 1],
    ['Arroz', 2, 2],
    ['Pan', 1, null],
  ]);
});

describe('sugerencias', () => {
  const purchases = [
    ...buy(1, 'Leche', '2026-12-07', '2026-12-14'),
    ...buy(2, 'Arroz', '2026-12-07', '2026-12-21'),
    ...buy(3, 'Pan', '2026-12-14'),
    ...buy(4, 'Huevos', '2026-12-14', '2026-12-21', '2026-12-28'),
  ];

  test('lo que toca esta semana, sin lo comprado una sola vez', () => {
    expect(suggestions(purchases, '2026-12-28', new Set()).map(({ name }) => name)).toEqual([
      'Huevos',
      'Leche',
    ]);
  });

  test('cada 2 semanas: toca la siguiente vez, no antes', () => {
    expect(suggestions(purchases, '2027-01-04', new Set()).map(({ name }) => name)).toContain(
      'Arroz',
    );
  });

  test('no sugiere lo que ya está en la lista', () => {
    expect(suggestions(purchases, '2026-12-28', new Set([1])).map(({ name }) => name)).toEqual([
      'Huevos',
    ]);
  });
});
