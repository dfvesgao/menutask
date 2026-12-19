import { parseEntry } from './entry';
import { cleanName, nameKey } from './normalize';
import { weekLabel, weekStart } from './week';

describe('normalizar', () => {
  test('limpia espacios y puntuación final', () => {
    expect(cleanName('  Leche   entera. ')).toBe('Leche entera');
  });

  test('ignora mayúsculas y tildes al comparar', () => {
    expect(nameKey(' Piña. ')).toBe(nameKey('PINA'));
    expect(nameKey('Jamón')).toBe('jamon');
  });

  test('un texto sin letras queda vacío', () => {
    expect(nameKey(' . ')).toBe('');
  });
});

describe('separar la cantidad', () => {
  test.each([
    ['Leche entera x3', 'Leche entera', 'x3'],
    ['Leche entera X 3', 'Leche entera', 'x3'],
    ['papas 2 kg', 'papas', '2 kg'],
    ['Queso 1,5 libras.', 'Queso', '1,5 libras'],
  ])('%s', (text, name, quantity) => {
    expect(parseEntry(text)).toEqual({ name, quantity });
  });

  test.each(['Jabón 3 en 1', 'Teriyaki-soja', 'x3', 'Pan tajado'])('%s no lleva cantidad', (text) => {
    expect(parseEntry(text)).toEqual({ name: text, quantity: null });
  });
});

describe('semana', () => {
  test.each([
    ['lunes a las 00:00', new Date(2026, 11, 14), '2026-12-14'],
    ['sábado', new Date(2026, 11, 19, 12), '2026-12-14'],
    ['domingo a las 23:59', new Date(2026, 11, 20, 23, 59), '2026-12-14'],
    ['lunes siguiente', new Date(2026, 11, 21), '2026-12-21'],
    ['cambio de año', new Date(2027, 0, 1), '2026-12-28'],
  ])('%s', (_, date, expected) => {
    expect(weekStart(date)).toBe(expected);
  });
});

test.each([
  ['2026-12-14', '14–20 dic 2026'],
  ['2026-12-28', '28 dic – 3 ene 2027'],
  ['2026-11-30', '30 nov – 6 dic 2026'],
])('etiqueta de la semana %s', (startsOn, label) => {
  expect(weekLabel(startsOn)).toBe(label);
});
