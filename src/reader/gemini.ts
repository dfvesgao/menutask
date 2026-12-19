import { MENU_DAYS } from '@/domain/week';

import { toJpegBase64 } from './image';
import { parseReading } from './parse';
import { ReaderError, type ListReader } from './types';

const URL = 'https://generativelanguage.googleapis.com/v1beta/interactions';
/** Con fotos reales, 20 s no bastaban. */
const TIMEOUT_MS = 60_000;

const uncertain = { type: 'boolean', description: 'true si la letra no se lee con seguridad' };

/** Forma exacta de la respuesta. Gemini la respeta, pero parseReading la vuelve a comprobar. */
const SCHEMA = {
  type: 'object',
  properties: {
    sections: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          store: { type: 'string' },
          items: {
            type: 'array',
            items: {
              type: 'object',
              properties: {
                name: { type: 'string' },
                quantity: { type: 'string', description: 'Como "x3" o "2 kg"; vacío si no hay' },
                uncertain,
              },
              required: ['name', 'quantity', 'uncertain'],
            },
          },
        },
        required: ['store', 'items'],
      },
    },
    menu: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          day: { type: 'string', enum: MENU_DAYS.map(({ name }) => name.toLowerCase()) },
          text: { type: 'string' },
          uncertain,
        },
        required: ['day', 'text', 'uncertain'],
      },
    },
  },
  required: ['sections', 'menu'],
};

const prompt = (knownStores: string[]) => `
La foto es una pizarra de casa, escrita a mano en español de Colombia. Transcribe lo que pone.

A la izquierda está la lista de la compra, en varias columnas. Cada título es un sitio y debajo van
sus productos. Sitios habituales: ${knownStores.join(', ')}. Si un título se parece a uno de ellos,
usa ese nombre exacto; si es claramente otro, escríbelo tal cual.
- Un producto por elemento, aunque haya varios en la misma línea o a la derecha del título.
- Si un producto ocupa dos líneas, únelo.
- Separa la cantidad del nombre: "Leche entera x3" es "Leche entera" con cantidad "x3".
- Omite los sitios sin productos y lo que esté tachado.

A la derecha está el menú, con un texto por día. Omite los días vacíos. Una flecha con "x2" hacia el
día siguiente significa que se repite la comida: pon el mismo texto en los dos días.

Corrige tildes y mayúsculas, pero no inventes ni completes nada. Marca "uncertain" cuando dudes.
`;

type Interaction = {
  status?: string;
  usage?: { total_thought_tokens?: number; total_output_tokens?: number };
  steps?: { type?: string; content?: { type?: string; text?: string }[] }[];
};

async function errorFor(response: Response): Promise<ReaderError> {
  if (response.status === 401 || response.status === 403) return new ReaderError('key');
  if (response.status === 404) return new ReaderError('model');
  if (response.status === 429) return new ReaderError('limit');
  // Una clave mal copiada llega como 400.
  const body = await response.text().catch(() => '');
  if (/API_KEY_INVALID|API key not valid/i.test(body)) return new ReaderError('key');
  return new ReaderError('unavailable');
}

export function createGeminiReader({
  apiKey,
  model,
}: {
  apiKey: string;
  model: string;
}): ListReader {
  return {
    async read(photo, { knownStores }) {
      const data = await toJpegBase64(photo);
      const startedAt = Date.now();
      const logTime = (result: string) => {
        if (__DEV__) console.log(`Gemini (${model}): ${Date.now() - startedAt} ms, ${result}`);
      };
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);
      try {
        const response = await fetch(URL, {
          method: 'POST',
          signal: controller.signal,
          headers: {
            'Content-Type': 'application/json',
            'x-goog-api-key': apiKey,
            'Api-Revision': '2026-05-20',
          },
          body: JSON.stringify({
            model,
            store: false,
            input: [
              { type: 'text', text: prompt(knownStores) },
              { type: 'image', data, mime_type: 'image/jpeg' },
            ],
            generation_config: { thinking_level: 'low' },
            response_format: { type: 'text', mime_type: 'application/json', schema: SCHEMA },
          }),
        });
        if (!response.ok) {
          logTime(`HTTP ${response.status}`);
          throw await errorFor(response);
        }
        const interaction = (await response.json()) as Interaction;
        logTime(`${interaction.status} ${JSON.stringify(interaction.usage)}`);
        if (interaction.status !== 'completed') throw new ReaderError('invalid');
        const text = (interaction.steps ?? [])
          .filter((step) => step.type === 'model_output')
          .flatMap((step) => step.content ?? [])
          .map((content) => content.text ?? '')
          .join('');
        return parseReading(text);
      } catch (error) {
        if (error instanceof ReaderError) throw error;
        if (controller.signal.aborted) {
          logTime('cortado por tiempo');
          throw new ReaderError('timeout');
        }
        throw new ReaderError(error instanceof SyntaxError ? 'invalid' : 'offline');
      } finally {
        clearTimeout(timer);
      }
    },
  };
}
