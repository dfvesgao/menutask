import { useFocusEffect } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useCallback, useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';

import { BarRow } from '@/components/BarRow';
import { Card } from '@/components/Card';
import { EmptyState } from '@/components/EmptyState';
import { Screen } from '@/components/Screen';
import { getStats, type Stats } from '@/db/stats';
import { frequencyLabel } from '@/domain/stats';
import { showError } from '@/hooks/showError';
import { colors, fontSize, radius, spacing } from '@/theme';

const TOP = 10;

export default function EstadisticasScreen() {
  const db = useSQLiteContext();
  const [stats, setStats] = useState<Stats | null>(null);

  useFocusEffect(
    useCallback(() => {
      getStats(db).then(setStats).catch(showError);
    }, [db]),
  );

  if (!stats) return <Screen title="Estadísticas" />;
  if (stats.purchases === 0) {
    return (
      <Screen title="Estadísticas">
        <EmptyState
          icon={{ ios: 'chart.bar', android: 'bar_chart' }}
          message="Aquí verás qué compras más y cada cuánto, cuando marques algo como comprado."
        />
      </Screen>
    );
  }

  const top = stats.products.slice(0, TOP);
  return (
    <Screen title="Estadísticas">
      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.tiles}>
          <Tile value={stats.weeks} label={stats.weeks === 1 ? 'semana' : 'semanas'} />
          <Tile value={stats.purchases} label="compras" />
          <Tile value={Math.round(stats.purchases / stats.weeks)} label="por semana" />
        </View>
        <Card title="Lo que más compras">
          {top.map((product) => (
            <BarRow
              key={product.productId}
              label={product.name}
              note={frequencyLabel(product.interval)}
              value={product.weeks}
              max={top[0].weeks}
              unit={product.weeks === 1 ? 'semana' : 'semanas'}
            />
          ))}
          <Text style={styles.note}>Número de semanas en que lo compraste.</Text>
        </Card>
        <Card title="Por sitio">
          {stats.stores.map((store) => (
            <BarRow
              key={store.id}
              label={store.name}
              value={store.purchases}
              max={stats.stores[0].purchases}
              unit="compras"
            />
          ))}
        </Card>
      </ScrollView>
    </Screen>
  );
}

function Tile({ value, label }: { value: number; label: string }) {
  return (
    <View style={styles.tile} accessible accessibilityLabel={`${value} ${label}`}>
      <Text style={styles.tileValue}>{value}</Text>
      <Text style={styles.note}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  content: { gap: spacing.sm, paddingBottom: spacing.lg },
  tiles: { flexDirection: 'row', gap: spacing.sm },
  tile: {
    flex: 1,
    padding: spacing.md,
    borderRadius: radius.lg,
    backgroundColor: colors.surface,
  },
  tileValue: {
    color: colors.text,
    fontSize: fontSize.title,
    fontWeight: '700',
    fontVariant: ['tabular-nums'],
  },
  note: { color: colors.textMuted, fontSize: fontSize.small },
});
