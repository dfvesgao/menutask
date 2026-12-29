# MenuTask

**English** · [Español](README.es.md)

An Android app that replaces my family's weekly whiteboard: the shopping list, grouped by store,
and the menu for the week. You take a photo of the whiteboard, an AI model reads the handwriting,
and you check things off at the market.

Built with Expo and React Native. It works offline, needs no server, and costs nothing to run. The
app's interface is in Spanish.

**[Download the APK](https://github.com/dfvesgao/menutask/releases/latest)** for Android 7 or later.

[![CI](https://github.com/dfvesgao/menutask/actions/workflows/ci.yml/badge.svg)](https://github.com/dfvesgao/menutask/actions/workflows/ci.yml)
![Expo SDK 58](https://img.shields.io/badge/Expo_SDK-58-000020?logo=expo)
![React Native](https://img.shields.io/badge/React_Native-0.88-61DAFB?logo=react&logoColor=black)
![TypeScript](https://img.shields.io/badge/TypeScript-6-3178C6?logo=typescript&logoColor=white)
![Platform: Android](https://img.shields.io/badge/platform-Android-3DDC84?logo=android&logoColor=white)
![License: MIT](https://img.shields.io/badge/license-MIT-blue)

<p align="center">
  <img src="docs/screenshots/demo.gif" alt="Checking items off the list, switching to the menu and opening the statistics" width="260">
</p>

| Shopping list | Weekly menu | Statistics | History | "How it works" |
|:---:|:---:|:---:|:---:|:---:|
| <img src="docs/screenshots/compra.png" alt="Shopping list grouped by store, with suggestions" width="150"> | <img src="docs/screenshots/menu.png" alt="Menu from Monday to Saturday" width="150"> | <img src="docs/screenshots/estadisticas.png" alt="Statistics with the most bought products" width="150"> | <img src="docs/screenshots/historial.png" alt="Previous weeks" width="150"> | <img src="docs/screenshots/ayuda.png" alt="First-launch tour, step 1 of 6" width="150"> |

_Screenshots use invented demo data._

## Features

- **Read the whiteboard from a photo.** Gemini reads the handwritten list and menu and returns
  structured JSON. You review and fix it before anything is saved. If the main model is slow or
  fails, a lighter model takes over once.
- **Shopping list by store**, with progress per store, quick entry, and undo when you check off or
  delete an item.
- **Voice entry.** Dictate several items at once ("leche, huevos y dos kilos de papa") and the app
  splits them and understands spoken quantities.
- **Weekly cycle.** Each week starts on Monday. Whatever you didn't buy moves to the new week as
  pending.
- **History** of every past week, with its list and its menu.
- **Statistics and suggestions.** What you buy most, purchases per store, and "you usually buy…"
  suggestions based on the median gap between purchases.
- **Stores and products** you can reorder, archive, rename and merge. Old names are kept as
  aliases, so the photo reader still recognises them.
- **Backup** to a JSON file and restore, from Settings.
- **"How it works" tour** that opens on first launch, for friends and family who get the APK.

## How it works

```mermaid
flowchart LR
  A[Photo of the whiteboard] --> B[Crop]
  B --> C[Gemini reads it<br>JSON schema]
  C -->|slow or error| D[Fallback model]
  C --> E[Review screen]
  D --> E
  E --> F[(SQLite)]
  G[Voice or typing] --> F
  F --> H[List · History · Statistics]
```

SQLite is the single source of truth. There is no global state library: screens read from the
database through small hooks and refresh when they come back into focus.

## Tech stack

| | |
|---|---|
| App | Expo SDK 58, React Native 0.88, React 19 with React Compiler, TypeScript |
| Navigation | Expo Router with native tabs |
| Data | `expo-sqlite`, with versioned migrations (`PRAGMA user_version`) |
| AI | Gemini API (free tier), called directly from the phone with a JSON schema |
| Voice | `expo-speech-recognition`, which uses Android's speech recognition (`es-CO`) |
| Other | `expo-image-picker`, `expo-image-manipulator`, `expo-secure-store`, `expo-sharing` |
| Tests | Jest (`jest-expo`) and React Native Testing Library, with a real SQLite database in Node |

## Project structure

```
src/app/         screens (each file is a route)
src/components/  reusable UI pieces
src/hooks/       screen logic: week, list, menu, voice, photo and review
src/db/          migrations, queries and backup
src/domain/      pure logic with unit tests: weeks, normalising names, stats, spoken quantities
src/reader/      whiteboard readers: Gemini and its fallback
plugins/         Expo config plugins (release signing, short C++ paths on Windows)
scripts/         signed APK build and demo data
```

The design decisions, the data model and the development phases are in
[docs/PLAN.md](docs/PLAN.md) (in Spanish).

## Privacy

- Everything stays on the phone. There is no account and no server.
- The Gemini API key is stored in the phone's secure storage and is never included in backups.
- Photos are cropped before they are sent to Gemini and are never saved. On the free tier, Google
  may use what you send to improve its products.
- Voice is processed by Google's speech recognition service on Android.

## Getting started

Requirements: Node 22.13 or later, JDK 17 (`JAVA_HOME`) and the Android SDK (`ANDROID_HOME`), which
comes with Android Studio. You need an Android phone with USB debugging, or an emulator.

```bash
npm install
npm run android      # build and install the development app on the phone
npm start            # only the dev server, enough if nothing native changed
npm test             # logic, database and screen tests
npm run typecheck
npm run lint
```

To read photos, create a free API key in [Google AI Studio](https://aistudio.google.com/apikey) and
paste it in the app's Settings. Everything else works without it.

Native folders (`android/`, `ios/`) are generated by Expo and are not in the repository. Rebuild
with `npm run android` after adding a native library, and run `npx expo prebuild --clean` first if
`app.json` or `app.config.ts` changed.

### Demo data

```bash
node scripts/demo-backup.js menutask-demo.json
```

This creates a backup with nine weeks of invented purchases and menus. Copy it to the phone and
restore it from Settings.

### Signed APK

```bash
npm run apk          # apk/menutask-<version>.apk
npm run apk -- demo  # apk/menutask-demo-<version>.apk, the variant used for screenshots
```

The build signs the APK with a key kept outside the repository, in `~/.lista-compra/`. Without that
key the build stops instead of falling back to the public debug key.

Three variants can be installed side by side, each with its own data: «MenuTask», «MenuTask (Dev)»
and «MenuTask (Demo)».

## License

[MIT](LICENSE) © dfvesgao
