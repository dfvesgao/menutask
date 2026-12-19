import { Alert } from 'react-native';

/** Para el `catch` de las operaciones de la base de datos: nunca fallan en silencio. */
export function showError(error: unknown) {
  console.error(error);
  Alert.alert('Algo ha fallado', 'No se pudo leer o guardar el último cambio. Inténtalo otra vez.');
}
