import { ScrollView, StyleSheet } from 'react-native';

import { BackupSettings } from '@/components/BackupSettings';
import { GeminiSettings } from '@/components/GeminiSettings';
import { Screen } from '@/components/Screen';
import { spacing } from '@/theme';

export default function AjustesScreen() {
  return (
    <Screen title="Ajustes">
      <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={styles.content}>
        <GeminiSettings />
        <BackupSettings />
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: { gap: spacing.md, paddingBottom: spacing.lg },
});
