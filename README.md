# Lista de la compra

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
```

Hay que volver a compilar con `npm run android` al añadir una librería nativa. Si cambia
`app.json` o `app.config.ts`, ejecuta antes `npx expo prebuild --clean`.

## Requisitos

Node 22.13 o superior, JDK 17 (`JAVA_HOME`) y Android SDK (`ANDROID_HOME`), que instala Android
Studio.
