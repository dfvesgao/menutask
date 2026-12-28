import { buildDraft } from '@/domain/review';

import { getReader } from '.';
import { createGeminiReader } from './gemini';
import { parseReading } from './parse';
import { getGeminiSettings } from './settings';

jest.mock('./image', () => ({ toJpegBase64: async () => 'FOTO' }));
jest.mock('./settings', () => ({
  BACKUP_MODEL: 'respaldo',
  getGeminiSettings: jest.fn(),
}));

const ANSWER = {
  sections: [
    { store: 'Fruver', items: [{ name: 'Leche entera.', quantity: 'x3', uncertain: false }] },
    { store: 'Panadería', items: [] },
    { store: 'Éxito', items: [{ name: 'Pan', quantity: '', uncertain: false }] },
  ],
  menu: [
    { day: 'miércoles', text: 'Verduras wok', uncertain: true },
    { day: 'domingo', text: 'Asado', uncertain: false },
    { day: 'jueves', text: ' ', uncertain: false },
  ],
};

const interaction = (text: string) => ({
  status: 'completed',
  steps: [{ type: 'thought' }, { type: 'model_output', content: [{ type: 'text', text }] }],
});
const response = (status: number, body: unknown) =>
  ({
    ok: status === 200,
    status,
    json: async () => body,
    text: async () => JSON.stringify(body),
  }) as Response;
const respond = (status: number, body: unknown) =>
  jest.spyOn(globalThis, 'fetch').mockResolvedValue(response(status, body));

const PHOTO = { uri: 'file://foto.jpg', width: 100, height: 100 };
const OPTIONS = { knownStores: ['Fruver', 'Otros'] };
const read = () =>
  createGeminiReader({ apiKey: 'CLAVE', model: 'modelo', timeoutMs: 60_000 }).read(PHOTO, OPTIONS);

beforeEach(() => {
  jest.spyOn(console, 'log').mockImplementation(() => {});
});

afterEach(() => {
  jest.restoreAllMocks();
  jest.useRealTimers();
});

test('limpia la respuesta y descarta lo vacío y los días sin menú', () => {
  expect(parseReading(JSON.stringify(ANSWER))).toEqual({
    sections: [
      { store: 'Fruver', items: [{ name: 'Leche entera', quantity: 'x3', uncertain: false }] },
      { store: 'Éxito', items: [{ name: 'Pan', quantity: null, uncertain: false }] },
    ],
    menu: [{ day: 3, text: 'Verduras wok', uncertain: true }],
  });
});

test.each(['no es json', 'null', '[]', '{"sections":[]}'])('rechaza %s', (text) => {
  expect(() => parseReading(text)).toThrow(expect.objectContaining({ reason: 'invalid' }));
});

test('envía la foto sin guardarla en Google y devuelve la lectura', async () => {
  const fetchMock = respond(200, interaction(JSON.stringify(ANSWER)));
  expect((await read()).sections).toHaveLength(2);
  const body = JSON.parse(fetchMock.mock.calls[0][1]?.body as string);
  expect(body).toMatchObject({ model: 'modelo', store: false });
  expect(body.input[0].text).toContain('Fruver, Otros');
  expect(body.input[1]).toEqual({ type: 'image', data: 'FOTO', mime_type: 'image/jpeg' });
});

test.each([
  [400, { error: { details: [{ reason: 'API_KEY_INVALID' }] } }, 'key'],
  [403, {}, 'key'],
  [404, {}, 'model'],
  [429, {}, 'limit'],
  [400, {}, 'unavailable'],
  [503, {}, 'unavailable'],
  [200, { status: 'incomplete' }, 'invalid'],
  [200, interaction('{'), 'invalid'],
])('HTTP %i %j → %s', async (status, body, reason) => {
  respond(status, body);
  await expect(read()).rejects.toMatchObject({ reason });
});

test('sin conexión', async () => {
  jest.spyOn(globalThis, 'fetch').mockRejectedValue(new TypeError('Network request failed'));
  await expect(read()).rejects.toMatchObject({ reason: 'offline' });
});

test('se rinde al minuto', async () => {
  jest.useFakeTimers();
  jest.spyOn(globalThis, 'fetch').mockImplementation(
    (_, init) =>
      new Promise((_resolve, reject) => {
        init?.signal?.addEventListener('abort', () => reject(new Error('Aborted')));
      }),
  );
  const result = expect(read()).rejects.toMatchObject({ reason: 'timeout' });
  await jest.advanceTimersByTimeAsync(60_000);
  await result;
});

test('une los sitios conocidos y manda los demás a Otros como dudosos', () => {
  const draft = buildDraft(parseReading(JSON.stringify(ANSWER)), {
    stores: [
      { id: 3, name: 'Fruver' },
      { id: 7, name: 'Otros' },
    ],
    fallbackStoreId: 7,
    menu: { 3: 'Alitas' },
  });
  expect(draft.items).toMatchObject([
    { storeId: 3, name: 'Leche entera', quantity: 'x3', uncertain: false, unknownStore: null },
    { storeId: 7, name: 'Pan', quantity: '', uncertain: true, unknownStore: 'Éxito' },
  ]);
  expect(draft.menu).toEqual([
    { day: 3, text: 'Verduras wok', uncertain: true, replaces: 'Alitas' },
  ]);
});

describe('modelo de respaldo', () => {
  const good = interaction(JSON.stringify(ANSWER));
  const useModel = (model: string, apiKey: string | null = 'CLAVE') =>
    jest.mocked(getGeminiSettings).mockResolvedValue({ apiKey, model });
  const modelsUsed = (fetchMock: jest.SpyInstance) =>
    fetchMock.mock.calls.map(([, init]) => JSON.parse(init.body).model);

  test.each([
    [503, {}],
    [429, {}],
    [200, interaction('{')],
  ])('entra si el principal falla con %i', async (status, body) => {
    useModel('modelo');
    const fetchMock = respond(200, good).mockResolvedValueOnce(response(status, body));
    expect((await (await getReader()).read(PHOTO, OPTIONS)).sections).toHaveLength(2);
    expect(modelsUsed(fetchMock)).toEqual(['modelo', 'respaldo']);
  });

  test('entra a los 35 segundos si el principal no contesta', async () => {
    jest.useFakeTimers();
    useModel('modelo');
    const fetchMock = respond(200, good).mockImplementationOnce(
      (_, init) =>
        new Promise((_resolve, reject) => {
          init?.signal?.addEventListener('abort', () => reject(new Error('Aborted')));
        }),
    );
    const reading = (await getReader()).read(PHOTO, OPTIONS);
    await jest.advanceTimersByTimeAsync(34_000);
    expect(modelsUsed(fetchMock)).toEqual(['modelo']);
    await jest.advanceTimersByTimeAsync(1_000);
    expect((await reading).sections).toHaveLength(2);
    expect(modelsUsed(fetchMock)).toEqual(['modelo', 'respaldo']);
  });

  test.each([
    [403, 'key'],
    [404, 'model'],
  ])('no entra con HTTP %i, que se arregla en Ajustes', async (status, reason) => {
    useModel('modelo');
    const fetchMock = respond(status, {});
    await expect((await getReader()).read(PHOTO, OPTIONS)).rejects.toMatchObject({ reason });
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  test('no entra sin conexión', async () => {
    useModel('modelo');
    const fetchMock = jest.spyOn(globalThis, 'fetch').mockRejectedValue(new TypeError('red'));
    const reading = (await getReader()).read(PHOTO, OPTIONS);
    await expect(reading).rejects.toMatchObject({ reason: 'offline' });
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  test('si los dos fallan, se explica el último error', async () => {
    useModel('modelo');
    const fetchMock = respond(429, {}).mockResolvedValueOnce(response(503, {}));
    const reading = (await getReader()).read(PHOTO, OPTIONS);
    await expect(reading).rejects.toMatchObject({ reason: 'limit' });
    expect(fetchMock).toHaveBeenCalledTimes(2);
  });

  test('si el elegido ya es el de respaldo, se usa una sola vez', async () => {
    useModel('respaldo');
    const fetchMock = respond(503, {});
    const reading = (await getReader()).read(PHOTO, OPTIONS);
    await expect(reading).rejects.toMatchObject({ reason: 'unavailable' });
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  test('sin clave no se envía nada', async () => {
    useModel('modelo', null);
    await expect(getReader()).rejects.toMatchObject({ reason: 'missingKey' });
  });
});
