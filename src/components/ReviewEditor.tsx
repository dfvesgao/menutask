import { SymbolView } from 'expo-symbols';
import { useState } from 'react';
import { ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';

import type { StoreSection } from '@/db/items';
import type { Draft, DraftItem, DraftMenuDay } from '@/domain/review';
import { MENU_DAYS } from '@/domain/week';
import { colors, fontSize, radius, spacing, touchSize } from '@/theme';

import { StoreChips } from './StoreChips';
import { Touchable } from './Touchable';

type Props = { stores: StoreSection[]; draft: Draft; onChange: (draft: Draft) => void };

/** Corrige lo leído en la foto. Lo dudoso va en amarillo. */
export function ReviewEditor({ stores, draft, onChange }: Props) {
  const changeItem = (changed: DraftItem) =>
    onChange({
      ...draft,
      items: draft.items.map((item) => (item.key === changed.key ? changed : item)),
    });
  const removeItem = (key: string) =>
    onChange({ ...draft, items: draft.items.filter((item) => item.key !== key) });
  const changeDay = (changed: DraftMenuDay) =>
    onChange({
      ...draft,
      menu: draft.menu.map((entry) => (entry.day === changed.day ? changed : entry)),
    });

  return (
    <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={styles.content}>
      {stores.map((store) => {
        const items = draft.items.filter((item) => item.storeId === store.id);
        if (items.length === 0) return null;
        return (
          <View key={store.id} style={styles.section}>
            <Text style={styles.heading}>{store.name}</Text>
            {items.map((item) => (
              <ItemFields
                key={item.key}
                item={item}
                stores={stores}
                onChange={changeItem}
                onRemove={() => removeItem(item.key)}
              />
            ))}
          </View>
        );
      })}
      {draft.menu.length > 0 && (
        <View style={styles.section}>
          <Text style={styles.heading}>Menú</Text>
          {draft.menu.map((entry) => {
            const name = MENU_DAYS.find(({ day }) => day === entry.day)?.name ?? '';
            return (
              <View key={entry.day} style={styles.day}>
                <Text style={styles.note}>{name}</Text>
                <TextInput
                  style={[styles.input, entry.uncertain && styles.uncertain]}
                  value={entry.text}
                  onChangeText={(text) => changeDay({ ...entry, text, uncertain: false })}
                  multiline
                  accessibilityLabel={`Menú del ${name.toLowerCase()}`}
                />
                {entry.replaces && (
                  <Text style={styles.warning}>Sustituye a «{entry.replaces}»</Text>
                )}
              </View>
            );
          })}
        </View>
      )}
    </ScrollView>
  );
}

type ItemProps = {
  item: DraftItem;
  stores: StoreSection[];
  onChange: (item: DraftItem) => void;
  onRemove: () => void;
};

function ItemFields({ item, stores, onChange, onRemove }: ItemProps) {
  const [moving, setMoving] = useState(false);
  return (
    <View style={styles.item}>
      <View style={styles.row}>
        <TextInput
          style={[styles.input, styles.name, item.uncertain && styles.uncertain]}
          value={item.name}
          onChangeText={(name) => onChange({ ...item, name, uncertain: false })}
          accessibilityLabel={item.uncertain ? 'Producto dudoso' : 'Producto'}
        />
        <TextInput
          style={[styles.input, styles.quantity]}
          value={item.quantity}
          onChangeText={(quantity) => onChange({ ...item, quantity })}
          placeholder="Cant."
          placeholderTextColor={colors.textMuted}
          accessibilityLabel={`Cantidad de ${item.name}`}
        />
        <Touchable
          style={styles.icon}
          onPress={() => setMoving(!moving)}
          accessibilityRole="button"
          accessibilityLabel={`Cambiar de sitio ${item.name}`}>
          <SymbolView
            name={{ ios: 'arrow.left.arrow.right', android: 'swap_horiz' }}
            size={22}
            tintColor={colors.textMuted}
          />
        </Touchable>
        <Touchable
          style={styles.icon}
          onPress={onRemove}
          accessibilityRole="button"
          accessibilityLabel={`Quitar ${item.name}`}>
          <SymbolView
            name={{ ios: 'xmark', android: 'close' }}
            size={20}
            tintColor={colors.textMuted}
          />
        </Touchable>
      </View>
      {item.unknownStore && (
        <Text style={styles.warning}>En la pizarra pone «{item.unknownStore}»</Text>
      )}
      {moving && (
        <StoreChips
          stores={stores}
          selectedId={item.storeId}
          onSelect={(storeId) => onChange({ ...item, storeId, unknownStore: null })}
          action="Mover a"
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  content: { gap: spacing.lg, paddingBottom: spacing.md },
  section: { gap: spacing.sm },
  heading: { color: colors.text, fontSize: fontSize.section, fontWeight: '700' },
  item: { gap: spacing.xs },
  row: { flexDirection: 'row', alignItems: 'center', gap: spacing.xs },
  day: { gap: spacing.xs },
  note: { color: colors.textMuted, fontSize: fontSize.small },
  warning: { color: colors.warning, fontSize: fontSize.small },
  input: {
    minHeight: touchSize,
    paddingHorizontal: spacing.sm,
    textAlignVertical: 'center',
    borderWidth: 1,
    borderColor: colors.surface,
    borderRadius: radius.md,
    backgroundColor: colors.surface,
    color: colors.text,
    fontSize: fontSize.body,
  },
  uncertain: { borderColor: colors.warning },
  name: { flex: 1 },
  quantity: { width: 72 },
  icon: { width: 40, height: touchSize, alignItems: 'center', justifyContent: 'center' },
});
