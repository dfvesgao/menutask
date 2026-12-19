import { Pressable, ScrollView, StyleSheet, Text } from 'react-native';

import { colors, fontSize, radius, spacing } from '@/theme';

type Props = {
  stores: { id: number; name: string }[];
  selectedId: number;
  onSelect: (storeId: number) => void;
  /** Qué hace tocar un sitio, para el lector de pantalla: "Añadir en", "Mover a"… */
  action: string;
};

/** Fila de sitios para elegir uno. */
export function StoreChips({ stores, selectedId, onSelect, action }: Props) {
  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      keyboardShouldPersistTaps="handled"
      contentContainerStyle={styles.chips}>
      {stores.map((store) => {
        const selected = store.id === selectedId;
        return (
          <Pressable
            key={store.id}
            style={[styles.chip, selected && styles.chipSelected]}
            onPress={() => onSelect(store.id)}
            accessibilityRole="button"
            accessibilityState={{ selected }}
            accessibilityLabel={`${action} ${store.name}`}>
            <Text style={[styles.text, selected && styles.textSelected]}>{store.name}</Text>
          </Pressable>
        );
      })}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  chips: { gap: spacing.sm },
  chip: {
    minHeight: 40,
    justifyContent: 'center',
    paddingHorizontal: spacing.md,
    borderRadius: radius.full,
    backgroundColor: colors.surface,
  },
  chipSelected: { backgroundColor: colors.accent },
  text: { color: colors.text, fontSize: fontSize.small },
  textSelected: { color: colors.onAccent, fontWeight: '600' },
});
