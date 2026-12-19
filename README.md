# MenuTask

App personal para la lista de la compra y el menú de la semana. El diseño está en
[docs/PLAN.md](docs/PLAN.md).

## Comandos

```powershell
npm install          # instalar dependencias
npm run android      # compilar e instalar la app de desarrollo en el teléfono (USB)
npm start            # solo el servidor: suficiente si no cambió nada nativo
npm run typecheck    # comprobar tipos
npm run lint         # comprobar estilo
npm test             # tests de la lógica, la base de datos y las pantallas
npm run apk          # generar la versión final firmada en apk/
```

Hay que volver a compilar con `npm run android` al añadir una librería nativa. Si cambia
`app.json` o `app.config.ts`, ejecuta antes `npx expo prebuild --clean`.

## Versión final (APK)

«MenuTask» funciona sin cable ni PC y convive con «MenuTask (Dev)»: son dos apps con datos separados. Los
datos se pasan con la copia de seguridad de Ajustes; la clave de Gemini hay que ponerla otra vez.

Para publicar una actualización:

1. En `app.json`, sube `version` (la que se ve) y suma 1 a `android.versionCode`.
2. `npm run apk`
3. `adb install -r apk/menutask-<version>.apk`. Conserva los datos.

La clave de firma está en `~/.lista-compra` (`lista.jks` y `firma.properties`), fuera del
repositorio. **Guarda una copia de esa carpeta en un sitio privado fuera del PC.** Android solo acepta
actualizaciones firmadas con la misma clave: si se pierde, hay que desinstalar la app y restaurar la
copia de seguridad.

## Nombre e icono

Solo cambia el nombre visible. El identificador (`com.dfvesgao.listacompra`) y las carpetas siguen
igual: Android trataría otro identificador como una app distinta, sin los datos. Los PNG de
`assets/images/` salen de `assets/icono.svg`.

## Requisitos

Node 22.13 o superior, JDK 17 (`JAVA_HOME`) y Android SDK (`ANDROID_HOME`), que instala Android
Studio.
