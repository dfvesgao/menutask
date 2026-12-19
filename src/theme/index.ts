/** Única fuente de colores y medidas. La app es siempre oscura. */
export const colors = {
  background: '#0F1214',
  surface: '#1A1F23',
  surfaceActive: '#273038',
  text: '#F2F5F7',
  textMuted: '#9AA7B2',
  accent: '#5AD19A',
} as const;

export const spacing = { xs: 4, sm: 8, md: 16, lg: 24, xl: 32 } as const;

export const fontSize = { body: 17, title: 30 } as const;
