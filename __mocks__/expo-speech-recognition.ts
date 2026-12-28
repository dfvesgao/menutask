/**
 * Solo para tests: el módulo de voz sin micrófono. `emitSpeech` simula lo que mandaría Android.
 * Jest lo usa en lugar del paquete real porque está en `__mocks__` junto a `node_modules`.
 */
import { useEffect } from 'react';

type Handler = (event: never) => void;
const handlers = new Map<string, Set<Handler>>();

export const ExpoSpeechRecognitionModule = {
  isRecognitionAvailable: jest.fn(() => true),
  requestPermissionsAsync: jest.fn(async () => ({ granted: true })),
  start: jest.fn(() => emitSpeech('start', {})),
  stop: jest.fn(() => emitSpeech('end', {})),
  abort: jest.fn(),
};

export function useSpeechRecognitionEvent(name: string, handler: Handler) {
  useEffect(() => {
    const set = handlers.get(name) ?? new Set();
    set.add(handler);
    handlers.set(name, set);
    return () => {
      set.delete(handler);
    };
  }, [name, handler]);
}

export function emitSpeech(name: string, event: object) {
  for (const handler of handlers.get(name) ?? []) handler(event as never);
}
