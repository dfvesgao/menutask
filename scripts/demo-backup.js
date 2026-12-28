/**
 * Crea una copia de seguridad con datos inventados, para probar la app o hacer capturas sin datos
 * reales: 8 semanas de compras y menús, y la semana actual a medias. Se restaura desde Ajustes.
 *
 *   node scripts/demo-backup.js menutask-demo.json
 */
const fs = require('fs');

const STORES = ['Supermercado', 'Plaza', 'Fruver', 'Carnicería', 'Panadería', 'Droguería', 'Otros'];

/** [nombre, sitio, cada cuántas semanas se compra, desfase, cantidad] */
const PRODUCTS = [
  ['Leche', 'Supermercado', 1, 0, 'x6'],
  ['Huevos', 'Supermercado', 1, 0, 'x30'],
  ['Pan tajado', 'Panadería', 1, 0, null],
  ['Banano', 'Fruver', 1, 0, null],
  ['Tomate', 'Fruver', 1, 0, '1 kg'],
  ['Cebolla', 'Fruver', 1, 0, null],
  ['Arroz', 'Supermercado', 2, 0, '2 kg'],
  ['Pechuga', 'Carnicería', 2, 1, '1 kg'],
  ['Café', 'Supermercado', 2, 1, null],
  ['Queso', 'Supermercado', 2, 0, null],
  ['Papa', 'Plaza', 2, 1, '3 kg'],
  ['Aguacate', 'Plaza', 2, 0, 'x2'],
  ['Aceite', 'Supermercado', 3, 0, null],
  ['Lentejas', 'Plaza', 3, 1, '500 g'],
  ['Detergente', 'Supermercado', 4, 2, null],
  ['Papel higiénico', 'Supermercado', 4, 0, 'x12'],
  ['Crema dental', 'Droguería', 4, 1, null],
  ['Piña', 'Fruver', 4, 3, null],
  ['Carne molida', 'Carnicería', 3, 2, '500 g'],
];

/** Lo que se apuntó y quedó sin comprar en cada semana, para que pase a la siguiente. */
const MISSED = { 2: ['Queso'], 5: ['Detergente'], 7: ['Pechuga'] };

const DISHES = [
  'Lentejas con arroz',
  'Sudado de pollo',
  'Arepas con huevo',
  'Pasta boloñesa',
  'Ajiaco',
  'Tortilla de papa',
  'Frijoles con arroz y aguacate',
  'Ensalada de pollo',
  'Arroz con pollo',
  'Crema de ahuyama',
  'Hamburguesas caseras',
  'Pescado con patacón',
  'Sancocho',
];

const nameKey = (text) =>
  text.trim().normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();

const isoDate = (date) =>
  `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;

function addDays(date, days) {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate() + days);
}

const today = new Date();
const monday = addDays(today, -((today.getDay() + 6) % 7));
const PAST_WEEKS = 8;

const tables = { weeks: [], stores: [], products: [], items: [], menu_entries: [] };
STORES.forEach((name, index) =>
  tables.stores.push({
    id: index + 1,
    name,
    name_key: nameKey(name),
    position: index,
    is_fixed: name === 'Otros' ? 1 : 0,
    archived: 0,
  }),
);
const storeId = (name) => STORES.indexOf(name) + 1;
PRODUCTS.forEach(([name, store], index) =>
  tables.products.push({ id: index + 1, name, name_key: nameKey(name), last_store_id: storeId(store) }),
);

let itemId = 0;
let pending = [];
for (let week = 0; week <= PAST_WEEKS; week++) {
  const current = week === PAST_WEEKS;
  const startsOn = addDays(monday, (week - PAST_WEEKS) * 7);
  tables.weeks.push({ id: week + 1, starts_on: isoDate(startsOn) });
  const saturday = `${isoDate(addDays(startsOn, 5))}T11:30:00.000Z`;
  const carried = new Set();

  // Lo que quedó sin comprar la semana anterior, que esta vez sí se compra.
  for (const item of pending) {
    carried.add(item.product_id);
    tables.items.push({
      ...item,
      id: ++itemId,
      week_id: week + 1,
      checked_at: current ? null : saturday,
      carried_from_item_id: item.id,
    });
  }
  pending = [];

  PRODUCTS.forEach(([name, store, every, offset, quantity], index) => {
    const productId = index + 1;
    if ((week + offset) % every !== 0 || carried.has(productId)) return;
    // La semana actual va a medias: lo de cada semana se deja para las sugerencias.
    if (current && (every === 1 ? !['Pan tajado', 'Banano', 'Tomate'].includes(name) : index % 2)) {
      return;
    }
    const missed = (MISSED[week] ?? []).includes(name);
    const item = {
      id: ++itemId,
      week_id: week + 1,
      store_id: storeId(store),
      product_id: productId,
      text: name,
      quantity,
      checked_at: missed || (current && name !== 'Pan tajado') ? null : saturday,
      carried_from_item_id: null,
    };
    tables.items.push(item);
    if (missed) pending.push(item);
  });

  for (let day = 1; day <= 6; day++) {
    if (current && day > 4) break;
    tables.menu_entries.push({
      week_id: week + 1,
      day,
      text: DISHES[(week * 5 + day * 2) % DISHES.length],
    });
  }
}

const backup = { app: 'lista-compra', version: 2, createdAt: new Date().toISOString(), tables };
const target = process.argv[2] ?? 'menutask-demo.json';
fs.writeFileSync(target, JSON.stringify(backup, null, 2));
console.log(`${target}: ${tables.weeks.length} semanas, ${tables.items.length} productos en listas`);
