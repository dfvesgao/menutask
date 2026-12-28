import { router } from 'expo-router';
import { ScrollView, StyleSheet, Text } from 'react-native';

import { BackupSettings } from '@/components/BackupSettings';
import { Button } from '@/components/Button';
import { Card } from '@/components/Card';
import { GeminiSettings } from '@/components/GeminiSettings';
import { Screen } from '@/components/Screen';
import { colors, fontSize, spacing } from '@/theme';

export default function AjustesScreen() {
  return (
    <Screen title="Ajustes">
      <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={styles.content}>
        <Card title="Sitios y productos">
          <Text style={styles.note}>
            Ordena tus sitios y une productos repetidos, como «Tomate» y «Tomates».
          </Text>
          <Button label="Sitios" onPress={() => router.push('/sitios')} />
          <Button label="Productos" secondary onPress={() => router.push('/productos')} />
        </Card>
        <GeminiSettings />
        <BackupSettings />
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: { gap: spacing.md, paddingBottom: spacing.lg },
  note: { color: colors.textMuted, fontSize: fontSize.small, lineHeight: 20 },
});
