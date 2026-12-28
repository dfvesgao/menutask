# Plan

App personal de Android (código preparado para iOS) que sustituye la pizarra semanal:
lista de la compra por sitio y menú de la semana. Sin servidor, sin tienda y sin coste.

## La semana

- Va de lunes a domingo. De lunes a viernes se llena la pizarra, el sábado o domingo se compra
  y el lunes empieza una semana nueva.
- Cada semana tiene **una** lista y **un** menú de lunes a sábado.
- Crear otra lista en la misma semana **añade** a la existente. Un producto que ya está en el mismo
  sitio no se duplica, así se puede fotografiar la pizarra varias veces.
- Lo no comprado se copia a la semana nueva como "pendiente de la semana pasada".

## Stack

Expo SDK 58, TypeScript, Expo Router, `expo-sqlite`, `expo-secure-store` (API key),
`expo-image-picker`, `expo-image-manipulator`, `expo-file-system`, `expo-sharing` y
`expo-speech-recognition` (dictado con el reconocimiento de voz de Android).
SQLite es la fuente de verdad; no hay librería de estado global.

## Carpetas

```
src/app/         pantallas (cada archivo es una ruta)
src/components/  piezas de interfaz reutilizables
src/theme/       colores y medidas
src/db/          migraciones y consultas
src/domain/      lógica pura con tests: normalizar, semanas, estadísticas
src/reader/      types, gemini, fallback (respaldo), index (elige lector)
fotos-pizarra/   fotos reales para probar los lectores (fuera de git)
```

## Modelo de datos

| Tabla | Campos principales |
|---|---|
| `weeks` | lunes de inicio (único) |
| `stores` | nombre, orden, archivado; "Otros" es fijo |
| `products` | nombre visible, clave normalizada única, último sitio |
| `product_aliases` | clave → producto, para recordar las fusiones |
| `items` | semana, sitio, producto, texto, cantidad (texto libre), `checked_at`, `carried_from_item_id` |
| `menu_entries` | semana, día (1 = lunes … 6 = sábado), texto libre |

Las estadísticas cuentan compras (lo marcado): un ítem arrastrado cuenta una sola vez, en la semana
en que se compró. "Sueles comprar X" sale si se compró al menos dos semanas y desde la última ha
pasado lo que suele pasar (mediana de los huecos entre compras).

Las fotos no se guardan: solo sirven para leer la pizarra.

## Pantallas

1. **Lista**: conmutador "Compra / Menú", secciones con progreso y entrada rápida abajo.
2. **Historial**: lista y menú de cada semana anterior.
3. **Estadísticas**
4. **Ajustes**: API key, modelo, sitios, productos y copia de seguridad.

Aparte, **Revisión** (compra y menú), solo después de una foto, y **Cómo funciona**: un recorrido de
6 pasos que se abre solo al arrancar la app hasta marcar "No volver a mostrar" (preferencia del
teléfono en `expo-sqlite/kv-store`, fuera de la copia de seguridad) y con el botón ? de Lista.

## Lectores

Interfaz común `ListReader.read(imageUri, { knownStores })`, que devuelve secciones y menú.

- **Gemini** (principal): `gemini-3.8-flash` por la Interactions API, con esquema JSON y
  `store: false`. Modelo editable en Ajustes. La foto se recorta siempre antes de enviarla, porque en
  el plan gratuito Google puede usarla para mejorar sus productos.
- **Respaldo**: `gemini-3.5-flash-lite`, también gratis y con la misma clave. Entra una sola vez si el
  principal pasa de 35 s, da límite, error del servicio o JSON inválido. Sin conexión no hay lector:
  se avisa y se puede reintentar.
- **ML Kit, descartado** (19-12-2026): probado con dos fotos reales, reconoció como mucho 5 de 7
  sitios y 3 productos por pizarra. No entiende la letra a mano.

```json
{
  "sections": [
    { "store": "Mercado", "items": [{ "name": "papas", "quantity": "2 kg", "uncertain": false }] }
  ],
  "menu": [{ "day": "lunes", "text": "lentejas con arroz", "uncertain": false }]
}
```

## Fases

1. Entorno y proyecto.
2. Lista a mano, menú a mano y deshacer al borrar o marcar.
3. Foto, lector Gemini y revisión.
4. Modelo de respaldo.
5. Ciclo semanal, historial y copia de seguridad en JSON.
6. Estadísticas y sugerencias "sueles comprar X". Después, sitios y productos en Ajustes: ordenar
   y archivar sitios; renombrar y fusionar productos (los nombres antiguos quedan en `product_aliases`).
7. Entrada por voz: botón de micrófono junto a la casilla, dictado continuo (cada pausa es una
   frase), varias cosas por frase ("leche, huevos y 2 kilos de papa") y deshacer. El APK firmado, el icono y el pulido visual se adelantaron antes de la fase 6,
   para usar la app sin PC mientras se acumulan semanas.
8. Tutorial de bienvenida, para compartir la app con amigos y familia.
