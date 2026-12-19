import { StyleSheet, Text } from 'react-native';

import { colors, fontSize } from '@/theme';

/** Mensaje para pantallas que todavía no tienen contenido. */
export function EmptyState({ message }: { message: string }) {
  return <Text style={styles.message}>{message}</Text>;
}

const styles = StyleSheet.create({
  message: { color: colors.textMuted, fontSize: fontSize.body, lineHeight: 24 },
});
