import { Alert } from 'react-native';

import { CatalogError } from '@/db/stores';

/**
 * Para el `catch` de las operaciones de la base de datos: nunca fallan en silencio. Los errores
 * previstos, como un nombre repetido, se explican tal cual.
 */
export function showError(error: unknown) {
  if (error instanceof CatalogError) {
    Alert.alert('No se puede', error.message);
    return;
  }
  console.error(error);
  Alert.alert('Algo ha fallado', 'No se pudo leer o guardar el último cambio. Inténtalo otra vez.');
}
