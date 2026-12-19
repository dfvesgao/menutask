import * as SecureStore from 'expo-secure-store';

const API_KEY = 'gemini_api_key';
const MODEL = 'gemini_model';

export const DEFAULT_MODEL = 'gemini-3.8-flash';
/** También gratis. Entra solo cuando el modelo elegido falla. */
export const BACKUP_MODEL = 'gemini-3.5-flash-lite';

/** Ajustes de Gemini. Van cifrados en el teléfono, fuera de la base de datos y de sus copias. */
export async function getGeminiSettings(): Promise<{ apiKey: string | null; model: string }> {
  const [apiKey, model] = await Promise.all([
    SecureStore.getItemAsync(API_KEY),
    SecureStore.getItemAsync(MODEL),
  ]);
  return { apiKey, model: model ?? DEFAULT_MODEL };
}

/** Con null se borra la clave. */
export async function setApiKey(apiKey: string | null): Promise<void> {
  if (apiKey) await SecureStore.setItemAsync(API_KEY, apiKey);
  else await SecureStore.deleteItemAsync(API_KEY);
}

/** Vacío vuelve al modelo por defecto. */
export async function setModel(model: string): Promise<void> {
  if (model) await SecureStore.setItemAsync(MODEL, model);
  else await SecureStore.deleteItemAsync(MODEL);
}
