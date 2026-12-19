import { buildDraft } from '@/domain/review';

import { createGeminiReader } from './gemini';
import { parseReading } from './parse';

jest.mock('./image', () => ({ toJpegBase64: async () => 'FOTO' }));

const ANSWER = {
  sections: [
    { store: 'D1', items: [{ name: 'Leche entera.', quantity: 'x3', uncertain: false }] },
    { store: 'Calipso', items: [] },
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
const respond = (status: number, body: unknown) =>
  jest.spyOn(globalThis, 'fetch').mockResolvedValue({
    ok: status === 200,
    status,
    json: async () => body,
    text: async () => JSON.stringify(body),
  } as Response);
const read = () =>
  createGeminiReader({ apiKey: 'CLAVE', model: 'modelo' }).read(
    { uri: 'file://foto.jpg', width: 100, height: 100 },
    { knownStores: ['D1', 'Otros'] },
  );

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
      { store: 'D1', items: [{ name: 'Leche entera', quantity: 'x3', uncertain: false }] },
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
  expect(body.input[0].text).toContain('D1, Otros');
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
      { id: 3, name: 'D1' },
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
