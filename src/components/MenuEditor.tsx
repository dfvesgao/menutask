import { ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';

import { MENU_DAYS } from '@/domain/week';
import { useMenu } from '@/hooks/useMenu';
import { colors, fontSize, radius, spacing, touchSize } from '@/theme';

/** El menú de una semana: un texto libre por día, de lunes a sábado. */
export function MenuEditor({ weekId }: { weekId: number }) {
  const { menu, setDay } = useMenu(weekId);
  if (!menu) return null;

  return (
    <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={styles.content}>
      {MENU_DAYS.map(({ day, name }) => (
        <View key={day} style={styles.day}>
          <Text style={styles.name}>{name}</Text>
          <TextInput
            style={styles.input}
            value={menu[day] ?? ''}
            onChangeText={(text) => setDay(day, text)}
            multiline
            placeholder="Sin menú"
            placeholderTextColor={colors.textMuted}
            accessibilityLabel={`Menú del ${name.toLowerCase()}`}
          />
        </View>
      ))}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  content: { gap: spacing.md, paddingVertical: spacing.sm },
  day: { gap: spacing.xs },
  name: { color: colors.text, fontSize: fontSize.section, fontWeight: '700' },
  input: {
    minHeight: touchSize,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    textAlignVertical: 'center',
    borderRadius: radius.md,
    backgroundColor: colors.surface,
    color: colors.text,
    fontSize: fontSize.body,
  },
});
