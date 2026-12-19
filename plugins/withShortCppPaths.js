const { withGradleProperties } = require('expo/config-plugins');

/**
 * Windows: ninja falla con rutas de 260 caracteres o más. CMake acorta las que pasan de 250, pero
 * Expo sube ese tope a 1024. Con menos de 250, la versión final no tiene sitio para acortarlas.
 */
const KEY = 'expo.android.cmakeObjectPathMax';

module.exports = function withShortCppPaths(config) {
  return withGradleProperties(config, (mod) => {
    mod.modResults = mod.modResults.filter((item) => item.type !== 'property' || item.key !== KEY);
    mod.modResults.push({ type: 'property', key: KEY, value: '250' });
    return mod;
  });
};
