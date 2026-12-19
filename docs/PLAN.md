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
`expo-image-picker`, `expo-image-manipulator` y `rn-mlkit-ocr` (por comprobar en la fase 4).
SQLite es la fuente de verdad; no hay librería de estado global.

## Carpetas

```
src/app/         pantallas (cada archivo es una ruta)
src/components/  piezas de interfaz reutilizables
src/theme/       colores y medidas
src/db/          migraciones y consultas
src/domain/      lógica pura con tests: normalizar, semanas, estadísticas
src/reader/      types, gemini, mlkit, layout, index (elige lector)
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

Un ítem arrastrado no cuenta como aparición nueva en las estadísticas.

Las fotos no se guardan: solo sirven para leer la pizarra.

## Pantallas

1. **Lista**: conmutador "Compra / Menú", secciones con progreso y entrada rápida abajo.
2. **Historial**: lista y menú de cada semana anterior.
3. **Estadísticas**
4. **Ajustes**: API key, modelo, sitios, productos y copia de seguridad.

Aparte, **Revisión** (compra y menú), solo después de una foto.

## Lectores

Interfaz común `ListReader.read(imageUri, { knownStores })`, que devuelve secciones y menú.

- **Gemini** (principal): `gemini-3.8-flash` por la Interactions API, con esquema JSON y
  `store: false`. Modelo editable en Ajustes. La foto se recorta siempre antes de enviarla, porque en
  el plan gratuito Google puede usarla para mejorar sus productos.
- **ML Kit** (respaldo): sin conexión, sin API key, con error, límite, JSON inválido o más de 20 s.
  Deduce columnas y títulos por posición. Google no documenta soporte de escritura manual.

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
4. Respaldo con ML Kit.
5. Ciclo semanal, historial y copia de seguridad en JSON.
6. Estadísticas y sugerencias "sueles comprar X".
7. Entrada por voz, pulido visual y APK firmado.
