import type { ConfigContext, ExpoConfig } from 'expo/config';

/**
 * Dos variantes que conviven en el teléfono, cada una con sus propios datos:
 * desarrollo (por defecto) y la final, que se compila con APP_VARIANT=production.
 */
const isProduction = process.env.APP_VARIANT === 'production';
const appId = isProduction ? 'com.dfvesgao.listacompra' : 'com.dfvesgao.listacompra.dev';

export default ({ config }: ConfigContext): ExpoConfig => ({
  ...config,
  name: isProduction ? 'Lista' : 'Lista (Dev)',
  slug: 'lista-compra',
  android: { ...config.android, package: appId },
  ios: { ...config.ios, bundleIdentifier: appId },
});
