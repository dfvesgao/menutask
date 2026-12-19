import { useEffect, useState } from 'react';
import { Linking, StyleSheet, Text, TextInput, View } from 'react-native';

import { showError } from '@/hooks/showError';
import { BACKUP_MODEL, DEFAULT_MODEL, getGeminiSettings, setApiKey, setModel } from '@/reader/settings';
import { colors, fontSize, radius, spacing, touchSize } from '@/theme';

import { Button } from './Button';

type Saved = { hasKey: boolean; model: string };

async function loadSettings(): Promise<Saved> {
  const { apiKey, model } = await getGeminiSettings();
  return { hasKey: apiKey !== null, model };
}

/** Clave y modelo de Gemini. La clave guardada no se vuelve a enseñar. */
export function GeminiSettings() {
  const [saved, setSaved] = useState<Saved>({ hasKey: false, model: DEFAULT_MODEL });
  const [key, setKey] = useState('');
  const [model, setModelText] = useState(DEFAULT_MODEL);

  const show = (settings: Saved) => {
    setSaved(settings);
    setModelText(settings.model);
  };
  useEffect(() => {
    loadSettings().then(show).catch(showError);
  }, []);

  const save = async () => {
    if (key.trim()) await setApiKey(key.trim());
    await setModel(model.trim());
    setKey('');
    show(await loadSettings());
  };
  const removeKey = async () => {
    await setApiKey(null);
    show(await loadSettings());
  };

  return (
    <View style={styles.container}>
      <Text style={styles.heading}>Leer la pizarra con Gemini</Text>
      <Text style={styles.note}>
        En el plan gratuito, Google puede usar las fotos para mejorar sus productos. Recórtalas para
        que solo salga la pizarra.
      </Text>
      <Text style={styles.note}>
        {saved.hasKey ? 'Clave guardada en este teléfono.' : 'Sin clave.'}
      </Text>
      <TextInput
        style={styles.input}
        value={key}
        onChangeText={setKey}
        secureTextEntry
        autoCapitalize="none"
        autoCorrect={false}
        placeholder={saved.hasKey ? 'Pega otra para cambiarla' : 'Pega aquí tu clave'}
        placeholderTextColor={colors.textMuted}
        accessibilityLabel="Clave de Gemini"
      />
      <Text style={styles.note}>Modelo</Text>
      <TextInput
        style={styles.input}
        value={model}
        onChangeText={setModelText}
        autoCapitalize="none"
        autoCorrect={false}
        placeholder={DEFAULT_MODEL}
        placeholderTextColor={colors.textMuted}
        accessibilityLabel="Modelo de Gemini"
      />
      {saved.model !== BACKUP_MODEL && (
        <Text style={styles.note}>Si falla o tarda demasiado, se usa {BACKUP_MODEL}.</Text>
      )}
      <Button label="Guardar" onPress={() => save().catch(showError)} />
      <Button
        label="Conseguir una clave gratis"
        secondary
        onPress={() => Linking.openURL('https://aistudio.google.com/apikey').catch(showError)}
      />
      {saved.hasKey && (
        <Button label="Borrar la clave" secondary onPress={() => removeKey().catch(showError)} />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { gap: spacing.sm },
  heading: { color: colors.text, fontSize: fontSize.section, fontWeight: '700' },
  note: { color: colors.textMuted, fontSize: fontSize.small, lineHeight: 20 },
  input: {
    minHeight: touchSize,
    paddingHorizontal: spacing.md,
    borderRadius: radius.md,
    backgroundColor: colors.surface,
    color: colors.text,
    fontSize: fontSize.body,
  },
});
