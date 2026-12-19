import { createGeminiReader } from './gemini';
import { getGeminiSettings } from './settings';
import { ReaderError, type ListReader } from './types';

/** Elige el lector. Por ahora solo hay uno; en la fase 4 se añade ML Kit como respaldo. */
export async function getReader(): Promise<ListReader> {
  const { apiKey, model } = await getGeminiSettings();
  if (!apiKey) throw new ReaderError('missingKey');
  return createGeminiReader({ apiKey, model });
}
