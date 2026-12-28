import { parseSpoken } from './spoken';

test.each([
  ['leche', [{ name: 'Leche', quantity: null }]],
  [
    'leche huevos y pan tajado',
    [
      { name: 'Leche huevos', quantity: null },
      { name: 'Pan tajado', quantity: null },
    ],
  ],
  [
    'leche, huevos y pan',
    [
      { name: 'Leche', quantity: null },
      { name: 'Huevos', quantity: null },
      { name: 'Pan', quantity: null },
    ],
  ],
  ['2 kilos de papa', [{ name: 'Papa', quantity: '2 kg' }]],
  ['tres leches', [{ name: 'Leches', quantity: 'x3' }]],
  ['media libra de queso', [{ name: 'Queso', quantity: '1/2 libra' }]],
  ['1,5 litros de aceite', [{ name: 'Aceite', quantity: '1,5 l' }]],
  ['arroz 2 kg', [{ name: 'Arroz', quantity: '2 kg' }]],
  ['jabón 3 en 1', [{ name: 'Jabón 3 en 1', quantity: null }]],
  [
    'aceite e higos',
    [
      { name: 'Aceite', quantity: null },
      { name: 'Higos', quantity: null },
    ],
  ],
  ['  y , ', []],
])('%s', (text, entries) => {
  expect(parseSpoken(text)).toEqual(entries);
});
