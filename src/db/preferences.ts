import Storage from 'expo-sqlite/kv-store';

/**
 * Preferencias de este teléfono, aparte de los datos: no van en la copia de seguridad. Usa el almacén
 * clave-valor de expo-sqlite, que guarda en su propio archivo.
 */
const TUTORIAL_HIDDEN = 'tutorial.hidden';

export function isTutorialHidden(): boolean {
  return Storage.getItemSync(TUTORIAL_HIDDEN) === '1';
}

export function setTutorialHidden(hidden: boolean): void {
  if (hidden) Storage.setItemSync(TUTORIAL_HIDDEN, '1');
  else Storage.removeItemSync(TUTORIAL_HIDDEN);
}

let offeredThisLaunch = false;

/** Si toca enseñar el tutorial al abrir la app: una vez por arranque, hasta que se oculte. */
export function shouldOfferTutorial(): boolean {
  if (offeredThisLaunch || isTutorialHidden()) return false;
  offeredThisLaunch = true;
  return true;
}
