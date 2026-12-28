import { act, fireEvent, render, screen } from '@testing-library/react-native';
import * as speech from 'expo-speech-recognition';
import { Alert } from 'react-native';

import { migrate } from '@/db/migrations';
import { createTestDb } from '@/db/testing';
import type { Db } from '@/db/types';
import { ensureWeek } from '@/db/weeks';

import { ShoppingList } from './ShoppingList';

// La versión de prueba de __mocks__ añade `emitSpeech`, que el paquete real no tiene.
const { ExpoSpeechRecognitionModule, emitSpeech } = speech as typeof speech & {
  emitSpeech: (name: string, event: object) => void;
};

let mockDb: Db;
jest.mock('expo-sqlite', () => ({ useSQLiteContext: () => mockDb }));
jest.mock('expo-router', () => ({
  router: { push: jest.fn() },
  useFocusEffect: (effect: () => void) =>
    jest.requireActual<typeof import('react')>('react').useEffect(effect, [effect]),
}));

beforeEach(async () => {
  jest.clearAllMocks();
  mockDb = createTestDb();
  await migrate(mockDb);
  await render(<ShoppingList weekId={await ensureWeek(mockDb, '2026-12-14')} />);
  await screen.findByLabelText('Escribir en Supermercado');
});

const say = (transcript: string, isFinal: boolean) =>
  act(async () => emitSpeech('result', { isFinal, results: [{ transcript }] }));

test('dictar añade cada frase en el sitio elegido, y deshacer la quita', async () => {
  await fireEvent.press(screen.getByLabelText('Añadir en Fruver'));
  await fireEvent.press(screen.getByLabelText('Dictar productos'));
  expect(ExpoSpeechRecognitionModule.start).toHaveBeenCalledWith(
    expect.objectContaining({ lang: 'es-CO', continuous: true }),
  );
  await say('leche y dos kilos', false);
  expect(screen.getByLabelText('Producto').props.placeholder).toBe('leche y dos kilos');

  await say('leche y dos kilos de papa', true);
  expect(await screen.findByText('Añadido: Leche, Papa')).toBeTruthy();
  expect(screen.getByLabelText('Papa, 2 kg')).toBeTruthy();
  expect(screen.getByText('0/2')).toBeTruthy();

  await fireEvent.press(screen.getByText('Deshacer'));
  expect(await screen.findByLabelText('Escribir en Fruver')).toBeTruthy();
  expect(screen.queryByLabelText('Leche')).toBeNull();

  await fireEvent.press(screen.getByLabelText('Dejar de dictar'));
  expect(ExpoSpeechRecognitionModule.stop).toHaveBeenCalled();
  expect(screen.getByLabelText('Dictar productos')).toBeTruthy();
});

test('sin permiso de micrófono lo explica y no escucha', async () => {
  jest.spyOn(Alert, 'alert').mockImplementation(() => {});
  jest
    .mocked(ExpoSpeechRecognitionModule.requestPermissionsAsync)
    .mockResolvedValueOnce({ granted: false } as never);
  await fireEvent.press(screen.getByLabelText('Dictar productos'));
  expect(Alert.alert).toHaveBeenCalledWith('Dictado', expect.stringMatching(/permiso/));
  expect(ExpoSpeechRecognitionModule.start).not.toHaveBeenCalled();
});

test('un silencio no muestra error; sin conexión, sí', async () => {
  jest.spyOn(Alert, 'alert').mockImplementation(() => {});
  await act(async () => emitSpeech('error', { error: 'no-speech' }));
  expect(Alert.alert).not.toHaveBeenCalled();
  await act(async () => emitSpeech('error', { error: 'network' }));
  expect(Alert.alert).toHaveBeenCalledWith('Dictado', 'El dictado necesita conexión a internet.');
});
