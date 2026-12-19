import { ReaderError, type ListReader } from './types';

/** Fallos del modelo, no del usuario. Sin internet o con una clave mala, el respaldo fallaría igual. */
const RECOVERABLE: ReaderError['reason'][] = ['limit', 'timeout', 'unavailable', 'invalid'];

/** Lee con `main` y, si ese modelo falla, lo intenta una vez con `backup`. */
export function withFallback(main: ListReader, backup: ListReader): ListReader {
  return {
    async read(photo, options) {
      try {
        return await main.read(photo, options);
      } catch (error) {
        if (error instanceof ReaderError && RECOVERABLE.includes(error.reason)) {
          return backup.read(photo, options);
        }
        throw error;
      }
    },
  };
}
