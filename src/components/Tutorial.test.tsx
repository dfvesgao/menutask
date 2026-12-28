import { fireEvent, render, screen } from '@testing-library/react-native';
import { router } from 'expo-router';

import AyudaScreen from '@/app/ayuda';
import { isTutorialHidden, setTutorialHidden } from '@/db/preferences';
import { TUTORIAL } from '@/domain/tutorial';

jest.mock('expo-router', () => ({ router: { back: jest.fn(), push: jest.fn() } }));

beforeEach(() => {
  jest.clearAllMocks();
  setTutorialHidden(false);
});

test('recorre los pasos hacia delante y hacia atrás, y termina con Empezar', async () => {
  await render(<AyudaScreen />);
  expect(screen.getByText(TUTORIAL[0].title)).toBeTruthy();
  expect(screen.getByText('Saltar')).toBeTruthy();
  for (let step = 1; step < TUTORIAL.length; step++) {
    await fireEvent.press(screen.getByText('Siguiente'));
  }
  expect(screen.getByText(TUTORIAL.at(-1)!.title)).toBeTruthy();
  expect(screen.getByText(`${TUTORIAL.length} de ${TUTORIAL.length}`)).toBeTruthy();
  await fireEvent.press(screen.getByText('Atrás'));
  expect(screen.getByText(TUTORIAL.at(-2)!.title)).toBeTruthy();
  await fireEvent.press(screen.getByText('Siguiente'));
  await fireEvent.press(screen.getByText('Empezar'));
  expect(router.back).toHaveBeenCalled();
});

test('"No volver a mostrar" se guarda y se puede quitar', async () => {
  await render(<AyudaScreen />);
  const check = screen.getByRole('checkbox');
  expect(check).not.toBeChecked();
  await fireEvent.press(check);
  expect(check).toBeChecked();
  expect(isTutorialHidden()).toBe(true);
  await fireEvent.press(check);
  expect(isTutorialHidden()).toBe(false);
});

test('al abrir la app se ofrece una vez por arranque, y nunca si está oculto', () => {
  jest.isolateModules(() => {
    const prefs = jest.requireActual<typeof import('@/db/preferences')>('@/db/preferences');
    prefs.setTutorialHidden(true);
    expect(prefs.shouldOfferTutorial()).toBe(false);
    prefs.setTutorialHidden(false);
    expect(prefs.shouldOfferTutorial()).toBe(true);
    expect(prefs.shouldOfferTutorial()).toBe(false);
  });
});
