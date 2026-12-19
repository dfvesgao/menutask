import * as ImagePicker from 'expo-image-picker';
import { router } from 'expo-router';
import { useEffect } from 'react';
import { Alert } from 'react-native';

import { getGeminiSettings } from '@/reader/settings';

import { showError } from './showError';

// `allowsEditing` abre el recorte: solo debe salir la pizarra, porque la foto va a Google.
const OPTIONS: ImagePicker.ImagePickerOptions = { mediaTypes: ['images'], allowsEditing: true };

function openReview(result: ImagePicker.ImagePickerResult) {
  if (result.canceled) return;
  const { uri, width, height } = result.assets[0];
  router.push({ pathname: '/revision', params: { uri, width, height } });
}

async function takePhoto() {
  const permission = await ImagePicker.requestCameraPermissionsAsync();
  if (!permission.granted) {
    Alert.alert('Sin permiso para la cámara', 'Actívalo en los ajustes del teléfono o usa la galería.');
    return;
  }
  openReview(await ImagePicker.launchCameraAsync(OPTIONS));
}

async function choosePhoto() {
  openReview(await ImagePicker.launchImageLibraryAsync(OPTIONS));
}

/** Pide una foto de la pizarra, con recorte, y abre la revisión. */
export function useBoardPhoto() {
  useEffect(() => {
    // Android puede cerrar la app mientras la cámara está abierta. Aquí se recupera la foto.
    ImagePicker.getPendingResultAsync()
      .then((result) => {
        if (result && 'canceled' in result) openReview(result);
      })
      .catch(showError);
  }, []);

  return async () => {
    const { apiKey } = await getGeminiSettings();
    if (!apiKey) {
      Alert.alert('Falta la clave de Gemini', 'Hace falta para leer la pizarra. Es gratis.', [
        { text: 'Ahora no', style: 'cancel' },
        { text: 'Ir a Ajustes', onPress: () => router.push('/ajustes') },
      ]);
      return;
    }
    Alert.alert('Leer la pizarra', 'Recorta la foto para que solo salga la pizarra.', [
      { text: 'Cancelar', style: 'cancel' },
      { text: 'Galería', onPress: () => choosePhoto().catch(showError) },
      { text: 'Cámara', onPress: () => takePhoto().catch(showError) },
    ]);
  };
}
