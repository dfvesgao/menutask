import { SymbolView } from 'expo-symbols';
import { StyleSheet, Text, View } from 'react-native';

import type { Item } from '@/db/items';
import { colors, fontSize, spacing, touchSize } from '@/theme';

import { Touchable } from './Touchable';

const CARRIED = 'Pendiente de antes';

type Props = { item: Item; onToggle: () => void; onRemove: () => void };

/** Un producto: tocar la fila lo marca y la X lo borra. */
export function ItemRow({ item, onToggle, onRemove }: Props) {
  const checked = item.checked_at !== null;
  const carried = item.carried_from_item_id !== null;
  return (
    <View style={styles.row}>
      <Touchable
        style={styles.main}
        onPress={onToggle}
        accessibilityRole="checkbox"
        accessibilityState={{ checked }}
        accessibilityLabel={[item.text, item.quantity, carried && CARRIED].filter(Boolean).join(', ')}>
        <SymbolView
          name={
            checked
              ? { ios: 'checkmark.circle.fill', android: 'check_circle' }
              : { ios: 'circle', android: 'radio_button_unchecked' }
          }
          size={24}
          tintColor={checked ? colors.accent : colors.textMuted}
        />
        <View style={styles.name}>
          <Text style={[styles.text, checked && styles.checkedText]}>{item.text}</Text>
          {carried && <Text style={styles.note}>{CARRIED}</Text>}
        </View>
        {item.quantity && <Text style={styles.quantity}>{item.quantity}</Text>}
      </Touchable>
      <Touchable
        style={styles.remove}
        onPress={onRemove}
        accessibilityRole="button"
        accessibilityLabel={`Borrar ${item.text}`}>
        <SymbolView
          name={{ ios: 'xmark', android: 'close' }}
          size={20}
          tintColor={colors.textMuted}
        />
      </Touchable>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center' },
  main: {
    flex: 1,
    minHeight: touchSize,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  name: { flexShrink: 1 },
  note: { color: colors.textMuted, fontSize: fontSize.small },
  text: { color: colors.text, fontSize: fontSize.body },
  checkedText: { color: colors.textMuted, textDecorationLine: 'line-through' },
  quantity: { color: colors.textMuted, fontSize: fontSize.body },
  remove: {
    width: touchSize,
    height: touchSize,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
