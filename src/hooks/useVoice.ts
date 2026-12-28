import {
  ExpoSpeechRecognitionModule,
  useSpeechRecognitionEvent,
  type ExpoSpeechRecognitionErrorCode,
} from 'expo-speech-recognition';
import { useEffect, useState } from 'react';
import { Alert } from 'react-native';

/** Se deja de escuchar solo si nadie lo para: el micrófono no se queda abierto por descuido. */
const MAX_LISTENING_MS = 90_000;

/** Errores que no hace falta explicar: se paró a propósito o no se dijo nada. */
const SILENT: ExpoSpeechRecognitionErrorCode[] = ['aborted', 'no-speech', 'speech-timeout'];

const MESSAGES: Partial<Record<ExpoSpeechRecognitionErrorCode, string>> = {
  'not-allowed': 'La app no tiene permiso para usar el micrófono. Actívalo en los ajustes del teléfono.',
  network: 'El dictado necesita conexión a internet.',
  'language-not-supported': 'El reconocimiento de voz del teléfono no tiene el español instalado.',
  'service-not-allowed': 'Este teléfono no tiene un servicio de reconocimiento de voz activo.',
};

/**
 * Dictado continuo con el reconocimiento de voz de Android: cada pausa cierra una frase, que llega
 * a `onPhrase`. `partial` es lo que se va entendiendo antes de la pausa.
 */
export function useVoice(onPhrase: (text: string) => void) {
  const [listening, setListening] = useState(false);
  const [partial, setPartial] = useState('');

  useSpeechRecognitionEvent('start', () => setListening(true));
  useSpeechRecognitionEvent('end', () => {
    setListening(false);
    setPartial('');
  });
  useSpeechRecognitionEvent('result', (event) => {
    const text = event.results[0]?.transcript ?? '';
    if (!event.isFinal) {
      setPartial(text);
      return;
    }
    setPartial('');
    if (text.trim()) onPhrase(text);
  });
  useSpeechRecognitionEvent('error', (event) => {
    if (SILENT.includes(event.error)) return;
    Alert.alert('Dictado', MESSAGES[event.error] ?? 'No se pudo usar el dictado. Inténtalo otra vez.');
  });

  useEffect(() => {
    if (!listening) return;
    const timer = setTimeout(() => ExpoSpeechRecognitionModule.stop(), MAX_LISTENING_MS);
    return () => clearTimeout(timer);
  }, [listening]);

  // Al salir de la pantalla, el micrófono se cierra.
  useEffect(() => () => ExpoSpeechRecognitionModule.abort(), []);

  const start = async () => {
    if (!ExpoSpeechRecognitionModule.isRecognitionAvailable()) {
      Alert.alert('Dictado', MESSAGES['service-not-allowed']);
      return;
    }
    const { granted } = await ExpoSpeechRecognitionModule.requestPermissionsAsync();
    if (!granted) {
      Alert.alert('Dictado', MESSAGES['not-allowed']);
      return;
    }
    ExpoSpeechRecognitionModule.start({ lang: 'es-CO', interimResults: true, continuous: true });
  };

  const stop = () => ExpoSpeechRecognitionModule.stop();

  return { listening, partial, start, stop };
}
