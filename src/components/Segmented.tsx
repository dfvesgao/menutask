import { StyleSheet, Text, View } from 'react-native';

import { colors, fontSize, radius, spacing } from '@/theme';

import { Touchable } from './Touchable';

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
          <Touchable
            key={option}
            style={[styles.option, selected && styles.optionSelected]}
            onPress={() => onChange(option)}
            accessibilityRole="tab"
            accessibilityState={{ selected }}>
            <Text style={[styles.text, selected && styles.textSelected]}>{option}</Text>
          </Touchable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    flexDirection: 'row',
    padding: spacing.xs,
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
