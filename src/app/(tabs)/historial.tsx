import { router, useFocusEffect } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { SymbolView } from 'expo-symbols';
import { useCallback, useState } from 'react';
import { FlatList, StyleSheet, Text, View } from 'react-native';

import { EmptyState } from '@/components/EmptyState';
import { Screen } from '@/components/Screen';
import { Touchable } from '@/components/Touchable';
import { getPastWeeks, type PastWeek } from '@/db/history';
import { weekLabel, weekStart } from '@/domain/week';
import { showError } from '@/hooks/showError';
import { colors, fontSize, radius, spacing } from '@/theme';

export default function HistorialScreen() {
  const db = useSQLiteContext();
  const [weeks, setWeeks] = useState<PastWeek[] | null>(null);

  useFocusEffect(
    useCallback(() => {
      getPastWeeks(db, weekStart(new Date())).then(setWeeks).catch(showError);
    }, [db]),
  );

  return (
    <Screen title="Historial">
      {weeks && (
        <FlatList
          data={weeks}
          keyExtractor={(week) => String(week.id)}
          contentContainerStyle={styles.content}
          ListEmptyComponent={
            <EmptyState
              icon={{ ios: 'clock', android: 'history' }}
              message="Aquí verás las semanas anteriores a partir del próximo lunes."
            />
          }
          renderItem={({ item: week }) => (
            <Touchable
              style={styles.week}
              accessibilityRole="button"
              onPress={() =>
                router.push({ pathname: '/semana/[id]', params: { id: String(week.id) } })
              }>
              <View style={styles.texts}>
                <Text style={styles.label}>{weekLabel(week.starts_on)}</Text>
                <Text style={styles.summary}>
                  {week.total > 0 ? `${week.bought} de ${week.total} comprados` : 'Solo menú'}
                </Text>
              </View>
              <SymbolView
                name={{ ios: 'chevron.right', android: 'chevron_right' }}
                size={24}
                tintColor={colors.textMuted}
              />
            </Touchable>
          )}
        />
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: { gap: spacing.sm, paddingBottom: spacing.md },
  week: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    padding: spacing.md,
    borderRadius: radius.lg,
    backgroundColor: colors.surface,
  },
  texts: { flex: 1, gap: spacing.xs },
  label: { color: colors.text, fontSize: fontSize.body, fontWeight: '600' },
  summary: { color: colors.textMuted, fontSize: fontSize.small },
});
