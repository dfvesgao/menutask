# MenuTask

[English](README.md) · **Español**

App de Android que sustituye la pizarra semanal de mi familia: la lista de la compra, agrupada por
sitio, y el menú de la semana. Le haces una foto a la pizarra, un modelo de IA lee la letra a mano
y vas marcando lo que compras.

Hecha con Expo y React Native. Funciona sin conexión, no necesita servidor y no cuesta nada.

**[Descargar el APK](https://github.com/dfvesgao/menutask/releases/latest)** para Android 7 o superior.

[![CI](https://github.com/dfvesgao/menutask/actions/workflows/ci.yml/badge.svg)](https://github.com/dfvesgao/menutask/actions/workflows/ci.yml)
![Expo SDK 58](https://img.shields.io/badge/Expo_SDK-58-000020?logo=expo)
![React Native](https://img.shields.io/badge/React_Native-0.88-61DAFB?logo=react&logoColor=black)
![TypeScript](https://img.shields.io/badge/TypeScript-6-3178C6?logo=typescript&logoColor=white)
![Plataforma: Android](https://img.shields.io/badge/plataforma-Android-3DDC84?logo=android&logoColor=white)
![Licencia: MIT](https://img.shields.io/badge/licencia-MIT-blue)

<p align="center">
  <img src="docs/screenshots/demo.gif" alt="Marcar productos de la lista, pasar al menú y abrir las estadísticas" width="260">
</p>

| Compra | Menú | Estadísticas | Historial | Cómo funciona |
|:---:|:---:|:---:|:---:|:---:|
| <img src="docs/screenshots/compra.png" alt="Lista de la compra por sitio, con sugerencias" width="150"> | <img src="docs/screenshots/menu.png" alt="Menú de lunes a sábado" width="150"> | <img src="docs/screenshots/estadisticas.png" alt="Estadísticas con lo que más se compra" width="150"> | <img src="docs/screenshots/historial.png" alt="Semanas anteriores" width="150"> | <img src="docs/screenshots/ayuda.png" alt="Recorrido de bienvenida, paso 1 de 6" width="150"> |

_Los pantallazos usan datos inventados._

## Funciones

- **Lee la pizarra desde una foto.** Gemini lee la lista y el menú escritos a mano y devuelve un
  JSON estructurado. Lo revisas y corriges antes de guardar nada. Si el modelo principal tarda o
  falla, entra una vez uno más ligero.
- **Lista de la compra por sitio**, con el progreso de cada sitio, entrada rápida y deshacer al
  marcar o borrar.
- **Dictado por voz.** Dicta varias cosas a la vez («leche, huevos y dos kilos de papa») y la app
  las separa y entiende las cantidades dichas.
- **Ciclo semanal.** Cada semana empieza el lunes. Lo que no compraste pasa a la semana nueva como
  pendiente.
- **Historial** de cada semana anterior, con su lista y su menú.
- **Estadísticas y sugerencias.** Lo que más compras, las compras por sitio y sugerencias de
  «sueles comprar…», según la mediana del tiempo entre compras.
- **Sitios y productos** que puedes ordenar, archivar, renombrar y fusionar. Los nombres antiguos
  quedan como alias, para que el lector de fotos los siga reconociendo.
- **Copia de seguridad** en un archivo JSON y restauración, desde Ajustes.
- **Recorrido «Cómo funciona»**, que se abre al entrar por primera vez, para los amigos y la familia
  que reciben el APK.

## Cómo funciona

```mermaid
flowchart LR
  A[Foto de la pizarra] --> B[Recorte]
  B --> C[Gemini la lee<br>esquema JSON]
  C -->|tarda o falla| D[Modelo de respaldo]
  C --> E[Revisión]
  D --> E
  E --> F[(SQLite)]
  G[Voz o teclado] --> F
  F --> H[Lista · Historial · Estadísticas]
```

SQLite es la única fuente de verdad. No hay librería de estado global: las pantallas leen de la
base de datos con hooks pequeños y se actualizan al volver a mostrarse.

## Tecnologías

| | |
|---|---|
| App | Expo SDK 58, React Native 0.88, React 19 con React Compiler, TypeScript |
| Navegación | Expo Router con pestañas nativas |
| Datos | `expo-sqlite`, con migraciones versionadas (`PRAGMA user_version`) |
| IA | API de Gemini (plan gratuito), llamada desde el teléfono con un esquema JSON |
| Voz | `expo-speech-recognition`, que usa el reconocimiento de voz de Android (`es-CO`) |
| Otras | `expo-image-picker`, `expo-image-manipulator`, `expo-secure-store`, `expo-sharing` |
| Tests | Jest (`jest-expo`) y React Native Testing Library, con una base SQLite real en Node |

## Estructura

```
src/app/         pantallas (cada archivo es una ruta)
src/components/  piezas de interfaz reutilizables
src/hooks/       lógica de pantalla: semana, lista, menú, voz, foto y revisión
src/db/          migraciones, consultas y copia de seguridad
src/domain/      lógica pura con tests: semanas, normalizar nombres, estadísticas, cantidades dichas
src/reader/      lectores de la pizarra: Gemini y su respaldo
plugins/         config plugins de Expo (firma del APK, rutas C++ cortas en Windows)
scripts/         compilación del APK firmado y datos de demostración
```

Las decisiones de diseño, el modelo de datos y las fases de desarrollo están en
[docs/PLAN.md](docs/PLAN.md).

## Privacidad

- Todo se queda en el teléfono. No hay cuenta ni servidor.
- La clave de Gemini se guarda en el almacenamiento seguro del teléfono y nunca entra en las copias
  de seguridad.
- Las fotos se recortan antes de enviarlas a Gemini y no se guardan. En el plan gratuito, Google
  puede usar lo que se envía para mejorar sus productos.
- La voz la procesa el servicio de reconocimiento de voz de Google en Android.

## Cómo empezar

Requisitos: Node 22.13 o superior, JDK 17 (`JAVA_HOME`) y Android SDK (`ANDROID_HOME`), que instala
Android Studio. Hace falta un teléfono Android con depuración USB, o un emulador.

```bash
npm install
npm run android      # compilar e instalar la app de desarrollo en el teléfono
npm start            # solo el servidor: suficiente si no cambió nada nativo
npm test             # tests de la lógica, la base de datos y las pantallas
npm run typecheck
npm run lint
```

Para leer fotos, crea una clave gratis en [Google AI Studio](https://aistudio.google.com/apikey) y
pégala en Ajustes. Lo demás funciona sin ella.

Las carpetas nativas (`android/`, `ios/`) las genera Expo y no están en el repositorio. Vuelve a
compilar con `npm run android` al añadir una librería nativa y, si cambió `app.json` o
`app.config.ts`, ejecuta antes `npx expo prebuild --clean`.

### Datos de demostración

```bash
node scripts/demo-backup.js menutask-demo.json
```

Crea una copia de seguridad con nueve semanas de compras y menús inventados. Pásala al teléfono y
restáurala desde Ajustes.

### APK firmado

```bash
npm run apk          # apk/menutask-<versión>.apk
npm run apk -- demo  # apk/menutask-demo-<versión>.apk, la variante de los pantallazos
```

El APK se firma con una clave guardada fuera del repositorio, en `~/.lista-compra/`. Sin esa clave
la compilación se detiene en vez de usar la clave pública de pruebas.

Pueden convivir tres variantes en el teléfono, cada una con sus datos: «MenuTask», «MenuTask (Dev)»
y «MenuTask (Demo)».

Para publicar una actualización:

1. En `app.json`, sube `version` (la que se ve) y suma 1 a `android.versionCode`.
2. `npm run apk`
3. `adb install -r apk/menutask-<versión>.apk`. Conserva los datos.

Android solo acepta actualizaciones firmadas con la misma clave. **Guarda una copia de
`~/.lista-compra` en un sitio privado fuera del PC:** si se pierde, hay que desinstalar la app y
restaurar la copia de seguridad.

## Licencia

[MIT](LICENSE) © dfvesgao
