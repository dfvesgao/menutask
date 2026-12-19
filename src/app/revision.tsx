import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { ActivityIndicator, KeyboardAvoidingView, StyleSheet, Text, View } from 'react-native';

import { Button } from '@/components/Button';
import { ReviewEditor } from '@/components/ReviewEditor';
import { Screen } from '@/components/Screen';
import { showError } from '@/hooks/showError';
import { useReview } from '@/hooks/useReview';
import { colors, fontSize, spacing } from '@/theme';

/** Lee una foto de la pizarra y deja corregirla antes de añadirla a la lista. */
export default function RevisionScreen() {
  const params = useLocalSearchParams<{ uri: string; width: string; height: string }>();
  const { state, retry, setDraft, save } = useReview({
    uri: params.uri,
    width: Number(params.width),
    height: Number(params.height),
  });
  const [saving, setSaving] = useState(false);

  const confirm = async () => {
    setSaving(true);
    try {
      await save();
      router.back();
    } catch (error) {
      showError(error);
      setSaving(false);
    }
  };

  return (
    <Screen title="Revisar" edges={['top', 'left', 'right', 'bottom']}>
      {state.status === 'reading' && (
        <View style={styles.center}>
          <ActivityIndicator size="large" color={colors.accent} />
          <Text style={styles.message}>Leyendo la pizarra… Puede tardar más de un minuto.</Text>
          <Button label="Cancelar" secondary onPress={() => router.back()} />
        </View>
      )}
      {state.status === 'error' && (
        <View style={styles.center}>
          <Text style={styles.message}>{state.message}</Text>
          <Button label="Reintentar" onPress={retry} />
          <Button label="Volver" secondary onPress={() => router.back()} />
        </View>
      )}
      {state.status === 'ready' && (
        <KeyboardAvoidingView behavior="padding" style={styles.content}>
          <View style={styles.content}>
            <ReviewEditor stores={state.stores} draft={state.draft} onChange={setDraft} />
          </View>
          <View style={styles.actions}>
            <View style={styles.action}>
              <Button label="Descartar" secondary onPress={() => router.back()} />
            </View>
            <View style={styles.action}>
              <Button label="Guardar" disabled={saving} onPress={confirm} />
            </View>
          </View>
        </KeyboardAvoidingView>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: { flex: 1 },
  center: { flex: 1, justifyContent: 'center', gap: spacing.md },
  message: { color: colors.text, fontSize: fontSize.body, lineHeight: 24, textAlign: 'center' },
  actions: { flexDirection: 'row', gap: spacing.sm, paddingVertical: spacing.sm },
  action: { flex: 1 },
});
