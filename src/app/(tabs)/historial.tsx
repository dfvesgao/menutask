import { router, useFocusEffect } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useCallback, useState } from 'react';
import { FlatList, Pressable, StyleSheet, Text } from 'react-native';

import { EmptyState } from '@/components/EmptyState';
import { Screen } from '@/components/Screen';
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
            <EmptyState message="Aquí verás las semanas anteriores a partir del próximo lunes." />
          }
          renderItem={({ item: week }) => (
            <Pressable
              style={styles.week}
              accessibilityRole="button"
              onPress={() =>
                router.push({ pathname: '/semana/[id]', params: { id: String(week.id) } })
              }>
              <Text style={styles.label}>{weekLabel(week.starts_on)}</Text>
              <Text style={styles.summary}>
                {week.total > 0 ? `${week.bought} de ${week.total} comprados` : 'Solo menú'}
              </Text>
            </Pressable>
          )}
        />
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: { gap: spacing.sm, paddingBottom: spacing.md },
  week: {
    gap: spacing.xs,
    padding: spacing.md,
    borderRadius: radius.md,
    backgroundColor: colors.surface,
  },
  label: { color: colors.text, fontSize: fontSize.body, fontWeight: '600' },
  summary: { color: colors.textMuted, fontSize: fontSize.small },
});
