import { Directory, Paths } from 'expo-file-system';

/** Carpetas de la caché donde expo-image-picker y expo-image-manipulator dejan sus copias. */
const FOLDERS = ['ImagePicker', 'ImageManipulator'];

/** Borra las copias temporales de las fotos. Las originales de la galería no se tocan. */
export function deletePhotoCopies(): void {
  for (const name of FOLDERS) {
    const folder = new Directory(Paths.cache, name);
    if (folder.exists) folder.delete();
  }
}
