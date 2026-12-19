import { ScrollView, StyleSheet, Text } from 'react-native';

import { colors, fontSize, radius, spacing } from '@/theme';

import { Touchable } from './Touchable';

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
      style={styles.scroll}
      contentContainerStyle={styles.chips}>
      {stores.map((store) => {
        const selected = store.id === selectedId;
        return (
          <Touchable
            key={store.id}
            style={[styles.chip, selected && styles.chipSelected]}
            onPress={() => onSelect(store.id)}
            accessibilityRole="button"
            accessibilityState={{ selected }}
            accessibilityLabel={`${action} ${store.name}`}>
            <Text style={[styles.text, selected && styles.textSelected]}>{store.name}</Text>
          </Touchable>
        );
      })}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  // Llega hasta el borde de la pantalla: un sitio cortado indica que hay más.
  scroll: { flexGrow: 0, marginHorizontal: -spacing.md },
  chips: { gap: spacing.sm, paddingHorizontal: spacing.md },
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
