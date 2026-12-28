import type { ConfigContext, ExpoConfig } from 'expo/config';

/**
 * Variantes que conviven en el teléfono, cada una con sus propios datos: desarrollo (por defecto),
 * la final (APP_VARIANT=production) y una de demostración (APP_VARIANT=demo), igual que la final,
 * para sacar pantallazos con datos inventados sin tocar los reales.
 */
const VARIANTS = {
  development: { name: 'MenuTask (Dev)', appId: 'com.dfvesgao.listacompra.dev' },
  production: { name: 'MenuTask', appId: 'com.dfvesgao.listacompra' },
  demo: { name: 'MenuTask (Demo)', appId: 'com.dfvesgao.listacompra.demo' },
};
const variant = VARIANTS[process.env.APP_VARIANT as keyof typeof VARIANTS] ?? VARIANTS.development;
const isDevelopment = variant === VARIANTS.development;

/** En desarrollo, los colores al revés para distinguir las dos apps en el teléfono. */
const DEV_ICON = {
  backgroundColor: '#0F1214',
  foregroundImage: './assets/images/android-icon-foreground-dev.png',
};

export default ({ config }: ConfigContext): ExpoConfig => ({
  ...config,
  name: variant.name,
  slug: 'lista-compra',
  android: {
    ...config.android,
    package: variant.appId,
    adaptiveIcon: { ...config.android?.adaptiveIcon, ...(isDevelopment && DEV_ICON) },
  },
  ios: { ...config.ios, bundleIdentifier: variant.appId },
});
