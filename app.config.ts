import type { ConfigContext, ExpoConfig } from 'expo/config';

/**
 * Dos variantes que conviven en el teléfono, cada una con sus propios datos:
 * desarrollo (por defecto) y la final, que se compila con APP_VARIANT=production.
 */
const isProduction = process.env.APP_VARIANT === 'production';
const appId = isProduction ? 'com.dfvesgao.listacompra' : 'com.dfvesgao.listacompra.dev';

/** En desarrollo, los colores al revés para distinguir las dos apps en el teléfono. */
const DEV_ICON = {
  backgroundColor: '#0F1214',
  foregroundImage: './assets/images/android-icon-foreground-dev.png',
};

export default ({ config }: ConfigContext): ExpoConfig => ({
  ...config,
  name: isProduction ? 'MenuTask' : 'MenuTask (Dev)',
  slug: 'lista-compra',
  android: {
    ...config.android,
    package: appId,
    adaptiveIcon: { ...config.android?.adaptiveIcon, ...(!isProduction && DEV_ICON) },
  },
  ios: { ...config.ios, bundleIdentifier: appId },
});
