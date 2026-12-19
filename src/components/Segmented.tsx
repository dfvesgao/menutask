import { Pressable, StyleSheet, Text, View } from 'react-native';

import { colors, fontSize, radius, spacing } from '@/theme';

type Props<T extends string> = {
  options: readonly T[];
  value: T;
  onChange: (value: T) => void;
};

/** Conmutador entre unas pocas vistas de la misma pantalla. */
export function Segmented<T extends string>({ options, value, onChange }: Props<T>) {
  return (
    <View style={styles.container}>
      {options.map((option) => {
        const selected = option === value;
        return (
          <Pressable
            key={option}
            style={[styles.option, selected && styles.optionSelected]}
            onPress={() => onChange(option)}
            accessibilityRole="tab"
            accessibilityState={{ selected }}>
            <Text style={[styles.text, selected && styles.textSelected]}>{option}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    padding: spacing.xs,
    marginBottom: spacing.sm,
    borderRadius: radius.md,
    backgroundColor: colors.surface,
  },
  option: {
    flex: 1,
    minHeight: 40,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radius.md - spacing.xs,
  },
  optionSelected: { backgroundColor: colors.surfaceActive },
  text: { color: colors.textMuted, fontSize: fontSize.body },
  textSelected: { color: colors.text, fontWeight: '600' },
});
