import { ImageManipulator, SaveFormat } from 'expo-image-manipulator';

import type { Photo } from './types';

/** De sobra para leer la letra, y la subida pesa mucho menos que la foto original. */
const MAX_SIDE = 1600;

export async function toJpegBase64({ uri, width, height }: Photo): Promise<string> {
  const context = ImageManipulator.manipulate(uri);
  if (Math.max(width, height) > MAX_SIDE) {
    context.resize(width > height ? { width: MAX_SIDE } : { height: MAX_SIDE });
  }
  const image = await context.renderAsync();
  const { base64 } = await image.saveAsync({
    base64: true,
    compress: 0.8,
    format: SaveFormat.JPEG,
  });
  if (!base64) throw new Error('No se pudo preparar la foto');
  return base64;
}
