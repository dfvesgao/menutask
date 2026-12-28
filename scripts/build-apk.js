/**
 * Genera el APK final firmado en `apk/`. La carpeta `android/` se regenera como «MenuTask» para
 * compilar y, al acabar, vuelve a ser «MenuTask (Dev)», para que `npm run android` siga funcionando.
 * `npm run apk -- demo` genera en su lugar «MenuTask (Demo)», la variante para los pantallazos.
 */
const { execSync } = require('child_process');
const fs = require('fs');
const os = require('os');
const path = require('path');

const root = path.join(__dirname, '..');
const android = path.join(root, 'android');
const packageJson = path.join(root, 'package.json');

if (!fs.existsSync(path.join(os.homedir(), '.lista-compra', 'firma.properties'))) {
  console.error('Falta la clave de firma en ~/.lista-compra. Recupérala de tu copia (ver README).');
  process.exit(1);
}

function run(command, cwd, env) {
  execSync(command, { cwd, stdio: 'inherit', env: { ...process.env, ...env } });
}

/** Prebuild cambia scripts de package.json: se deja como estaba. */
function prebuild(env) {
  const original = fs.readFileSync(packageJson);
  try {
    run('npx expo prebuild --platform android --no-install', root, { CI: '1', ...env });
  } finally {
    fs.writeFileSync(packageJson, original);
  }
}

const variant = process.argv[2] ?? 'production';
if (!['production', 'demo'].includes(variant)) {
  console.error(`Variante desconocida: ${variant}. Usa «production» o «demo».`);
  process.exit(1);
}
const production = { APP_VARIANT: variant, NODE_ENV: 'production' };
try {
  prebuild(production);
  const gradle = process.platform === 'win32' ? '.\\gradlew.bat' : './gradlew';
  run(
    `${gradle} app:assembleRelease --build-cache -PreactNativeArchitectures=arm64-v8a --console=plain`,
    android,
    production,
  );

  const { version } = require('../app.json').expo;
  const prefix = variant === 'demo' ? 'menutask-demo' : 'menutask';
  const target = path.join(root, 'apk', `${prefix}-${version}.apk`);
  fs.mkdirSync(path.dirname(target), { recursive: true });
  fs.copyFileSync(path.join(android, 'app/build/outputs/apk/release/app-release.apk'), target);
  console.log(`\nAPK firmado: ${target}`);
} finally {
  prebuild({ APP_VARIANT: 'development' });
}
