import { withFallback } from './fallback';
import { createGeminiReader } from './gemini';
import { BACKUP_MODEL, getGeminiSettings } from './settings';
import { ReaderError, type ListReader } from './types';

/** Con fotos reales, una lectura buena llegó a tardar 27 s. */
const MAIN_TIMEOUT_MS = 35_000;
/** El último intento espera más, porque después ya no hay otro. */
const LAST_TIMEOUT_MS = 60_000;

/** Lector con el modelo de Ajustes y otro más ligero de respaldo. */
export async function getReader(): Promise<ListReader> {
  const { apiKey, model } = await getGeminiSettings();
  if (!apiKey) throw new ReaderError('missingKey');
  const backup = createGeminiReader({ apiKey, model: BACKUP_MODEL, timeoutMs: LAST_TIMEOUT_MS });
  if (model === BACKUP_MODEL) return backup;
  return withFallback(createGeminiReader({ apiKey, model, timeoutMs: MAIN_TIMEOUT_MS }), backup);
}
