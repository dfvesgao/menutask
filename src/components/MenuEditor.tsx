import { ScrollView, StyleSheet, Text, TextInput } from 'react-native';

import { MENU_DAYS } from '@/domain/week';
import { useMenu } from '@/hooks/useMenu';
import { colors, fontSize, spacing, touchSize } from '@/theme';

import { Card } from './Card';

type Props = { weekId: number; today: number };

/** El menú de una semana: un texto libre por día, de lunes a sábado. Destaca el de hoy. */
export function MenuEditor({ weekId, today }: Props) {
  const { menu, setDay } = useMenu(weekId);
  if (!menu) return null;

  return (
    <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={styles.content}>
      {MENU_DAYS.map(({ day, name }) => (
        <Card key={day}>
          <Text style={[styles.name, day === today && styles.today]}>
            {day === today ? `${name} · hoy` : name}
          </Text>
          <TextInput
            style={styles.input}
            value={menu[day] ?? ''}
            onChangeText={(text) => setDay(day, text)}
            multiline
            placeholder="Sin menú"
            placeholderTextColor={colors.textMuted}
            accessibilityLabel={`Menú del ${name.toLowerCase()}`}
          />
        </Card>
      ))}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  content: { gap: spacing.sm, paddingVertical: spacing.sm },
  name: { color: colors.textMuted, fontSize: fontSize.small, fontWeight: '600' },
  today: { color: colors.accent },
  input: {
    minHeight: touchSize,
    padding: 0,
    textAlignVertical: 'center',
    color: colors.text,
    fontSize: fontSize.body,
  },
});
