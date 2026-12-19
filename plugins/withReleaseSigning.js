const { withAppBuildGradle } = require('expo/config-plugins');

/**
 * Firma la versión final con la clave propia, que vive fuera del repositorio en
 * `~/.lista-compra/firma.properties`. La plantilla de Expo la firmaría con la clave de pruebas, que
 * es pública. Si falta la clave, Gradle se detiene en vez de usar la de pruebas.
 */
const SIGNING_CONFIG = `signingConfigs {
        release {
            def keyFolder = new File(System.getProperty('user.home'), '.lista-compra')
            def keyFile = new File(keyFolder, 'firma.properties')
            if (keyFile.exists()) {
                def key = new Properties()
                keyFile.withInputStream { key.load(it) }
                storeFile new File(keyFolder, key.storeFile)
                storePassword key.storePassword
                keyAlias key.keyAlias
                keyPassword key.storePassword
            }
        }`;

function replaceOnce(contents, pattern, replacement) {
  if (!pattern.test(contents)) {
    throw new Error(`withReleaseSigning: build.gradle ha cambiado y no encuentro ${pattern}`);
  }
  return contents.replace(pattern, replacement);
}

module.exports = function withReleaseSigning(config) {
  return withAppBuildGradle(config, (mod) => {
    if (mod.modResults.contents.includes('firma.properties')) return mod;
    const withKey = replaceOnce(mod.modResults.contents, /signingConfigs \{/, SIGNING_CONFIG);
    mod.modResults.contents = replaceOnce(
      withKey,
      /(buildTypes \{[\s\S]*?release \{[\s\S]*?signingConfig signingConfigs\.)debug/,
      '$1release',
    );
    return mod;
  });
};
