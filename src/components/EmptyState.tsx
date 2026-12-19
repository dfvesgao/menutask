import { SymbolView, type SymbolViewProps } from 'expo-symbols';
import { StyleSheet, Text, View } from 'react-native';

import { colors, fontSize, spacing } from '@/theme';

type Props = { icon: SymbolViewProps['name']; message: string };

/** Mensaje para pantallas que todavía no tienen contenido. */
export function EmptyState({ icon, message }: Props) {
  return (
    <View style={styles.container}>
      <SymbolView name={icon} size={56} tintColor={colors.surfaceActive} />
      <Text style={styles.message}>{message}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { alignItems: 'center', gap: spacing.md, padding: spacing.xl, paddingTop: 96 },
  message: {
    color: colors.textMuted,
    fontSize: fontSize.body,
    lineHeight: 24,
    textAlign: 'center',
  },
});
