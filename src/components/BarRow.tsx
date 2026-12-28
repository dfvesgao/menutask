import { StyleSheet, Text, View } from 'react-native';

import { colors, fontSize, spacing } from '@/theme';

type Props = { label: string; note?: string; value: number; max: number; unit: string };

/** Una fila de un ranking: nombre arriba y barra con su valor al final. */
export function BarRow({ label, note, value, max, unit }: Props) {
  const description = [label, note, `${value} ${unit}`].filter(Boolean).join(', ');
  return (
    <View style={styles.row} accessible accessibilityLabel={description}>
      <View style={styles.texts}>
        <Text style={styles.label} numberOfLines={1}>
          {label}
        </Text>
        {note && <Text style={styles.note}>{note}</Text>}
      </View>
      <View style={styles.track}>
        <View style={[styles.bar, { width: `${(value / max) * 85}%` }]} />
        <Text style={styles.value}>{value}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { gap: spacing.xs },
  texts: { flexDirection: 'row', alignItems: 'baseline', gap: spacing.sm },
  label: { flexShrink: 1, color: colors.text, fontSize: fontSize.body },
  note: { color: colors.textMuted, fontSize: fontSize.small },
  track: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  bar: {
    minWidth: 4,
    height: 8,
    borderTopRightRadius: 4,
    borderBottomRightRadius: 4,
    backgroundColor: colors.chart,
  },
  value: { color: colors.textMuted, fontSize: fontSize.small, fontVariant: ['tabular-nums'] },
});
