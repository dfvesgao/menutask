import { Pressable, StyleSheet, Text } from 'react-native';

import { colors, fontSize, radius, spacing, touchSize } from '@/theme';

type Props = { label: string; onPress: () => void; secondary?: boolean; disabled?: boolean };

export function Button({ label, onPress, secondary = false, disabled = false }: Props) {
  return (
    <Pressable
      style={[styles.button, secondary && styles.secondary, disabled && styles.disabled]}
      onPress={onPress}
      disabled={disabled}
      accessibilityRole="button">
      <Text style={[styles.text, secondary && styles.secondaryText]}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    minHeight: touchSize,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: spacing.md,
    borderRadius: radius.md,
    backgroundColor: colors.accent,
  },
  secondary: { backgroundColor: colors.surfaceActive },
  disabled: { opacity: 0.5 },
  text: { color: colors.onAccent, fontSize: fontSize.body, fontWeight: '600' },
  secondaryText: { color: colors.text },
});
