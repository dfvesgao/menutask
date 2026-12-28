/** Única fuente de colores y medidas. La app es siempre oscura. */
export const colors = {
  background: '#0F1214',
  surface: '#1A1F23',
  surfaceActive: '#273038',
  text: '#F2F5F7',
  textMuted: '#9AA7B2',
  accent: '#5AD19A',
  onAccent: '#0F1214',
  warning: '#F2B84B',
  /** Barras de las estadísticas: más oscuro que accent para que no deslumbre sobre el fondo. */
  chart: '#36A877',
} as const;

export const spacing = { xs: 4, sm: 8, md: 16, lg: 24, xl: 32 } as const;

export const fontSize = { small: 14, body: 17, section: 20, title: 30 } as const;

export const radius = { md: 12, lg: 16, full: 999 } as const;

/** Altura mínima de cualquier cosa que se toque con el dedo. */
export const touchSize = 48;
