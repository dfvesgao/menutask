import type { SymbolViewProps } from 'expo-symbols';

export type TutorialStep = { icon: SymbolViewProps['name']; title: string; text: string };

/** El recorrido de bienvenida, en el orden en que se enseña. */
export const TUTORIAL: TutorialStep[] = [
  {
    icon: { ios: 'checklist', android: 'checklist' },
    title: 'Tu lista, por sitios',
    text: 'Cada sitio donde compras tiene su tarjeta. Toca un producto para marcarlo como comprado y la X para borrarlo. Si te equivocas, toca Deshacer en el aviso de abajo.',
  },
  {
    icon: { ios: 'mic', android: 'mic' },
    title: 'Añadir productos',
    text: 'Elige el sitio en los botones de abajo y escribe, por ejemplo «Leche x3». O toca el micrófono y dilo: «leche, huevos y dos kilos de papa». Haz una pausa entre productos.',
  },
  {
    icon: { ios: 'camera', android: 'photo_camera' },
    title: 'Leer una lista escrita',
    text: '¿La lista está en una pizarra o en un papel? Toca la cámara, recorta la foto y revisa lo leído antes de guardarlo. Necesita una clave gratis de Gemini, que se pone en Ajustes.',
  },
  {
    icon: { ios: 'fork.knife', android: 'restaurant' },
    title: 'El menú de la semana',
    text: 'En Menú escribes qué se cocina cada día, de lunes a sábado. El de hoy sale en verde.',
  },
  {
    icon: { ios: 'calendar', android: 'calendar_month' },
    title: 'Cada lunes, lista nueva',
    text: 'Lo que no compraste pasa solo a la semana nueva, marcado como «Pendiente de antes». Las semanas anteriores quedan en Historial.',
  },
  {
    icon: { ios: 'lightbulb', android: 'lightbulb' },
    title: 'Te ayuda a recordar',
    text: 'Con unas semanas de uso, la lista te sugiere lo que sueles comprar y en Estadísticas ves qué compras más. En Ajustes puedes ordenar tus sitios y guardar una copia de seguridad.',
  },
];
