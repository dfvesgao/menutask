export type ReadItem = { name: string; quantity: string | null; uncertain: boolean };
export type ReadSection = { store: string; items: ReadItem[] };
/** `day`: 1 = lunes … 6 = sábado. */
export type ReadMenuDay = { day: number; text: string; uncertain: boolean };

/** Lo que un lector entiende de una foto de la pizarra. */
export type Reading = { sections: ReadSection[]; menu: ReadMenuDay[] };

export type Photo = { uri: string; width: number; height: number };

/** Lo cumplen todos los lectores, así la pantalla no depende de ninguno. */
export interface ListReader {
  read(photo: Photo, options: { knownStores: string[] }): Promise<Reading>;
}

const MESSAGES = {
  missingKey: 'Falta la clave de Gemini. Ponla en Ajustes.',
  key: 'Gemini no acepta la clave. Revísala en Ajustes.',
  model: 'Ese modelo de Gemini no existe. Revísalo en Ajustes.',
  limit: 'Has llegado al límite gratuito de Gemini. Inténtalo más tarde.',
  offline: 'No hay conexión con Gemini. Revisa internet.',
  timeout: 'Gemini ha tardado demasiado. Inténtalo otra vez.',
  unavailable: 'Gemini no está disponible ahora. Inténtalo otra vez.',
  invalid: 'Gemini ha dado una respuesta que no se entiende. Inténtalo otra vez.',
} as const;

/** Error de lectura con un mensaje que se puede enseñar tal cual. */
export class ReaderError extends Error {
  constructor(readonly reason: keyof typeof MESSAGES) {
    super(MESSAGES[reason]);
    this.name = 'ReaderError';
  }
}
