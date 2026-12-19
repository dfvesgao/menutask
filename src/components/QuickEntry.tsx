import { SymbolView } from 'expo-symbols';
import { useState, type Ref } from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
  type TextInputInstance,
} from 'react-native';

import type { StoreSection } from '@/db/items';
import { colors, fontSize, radius, spacing, touchSize } from '@/theme';

type Props = {
  stores: StoreSection[];
  storeId: number;
  onSelectStore: (storeId: number) => void;
  onAdd: (text: string) => void;
  inputRef: Ref<TextInputInstance>;
};

/** Entrada rápida: elegir sitio, escribir y Enter. El teclado sigue abierto para el siguiente. */
export function QuickEntry({ stores, storeId, onSelectStore, onAdd, inputRef }: Props) {
  const [text, setText] = useState('');
  const submit = () => {
    onAdd(text);
    setText('');
  };

  return (
    <View style={styles.container}>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={styles.chips}>
        {stores.map((store) => {
          const selected = store.id === storeId;
          return (
            <Pressable
              key={store.id}
              style={[styles.chip, selected && styles.chipSelected]}
              onPress={() => onSelectStore(store.id)}
              accessibilityRole="button"
              accessibilityState={{ selected }}
              accessibilityLabel={`Añadir en ${store.name}`}>
              <Text style={[styles.chipText, selected && styles.chipTextSelected]}>
                {store.name}
              </Text>
            </Pressable>
          );
        })}
      </ScrollView>
      <View style={styles.inputRow}>
        <TextInput
          ref={inputRef}
          style={styles.input}
          value={text}
          onChangeText={setText}
          onSubmitEditing={submit}
          submitBehavior="submit"
          returnKeyType="done"
          placeholder="Leche entera x3"
          placeholderTextColor={colors.textMuted}
          accessibilityLabel="Producto"
        />
        <Pressable
          style={styles.add}
          onPress={submit}
          accessibilityRole="button"
          accessibilityLabel="Añadir">
          <SymbolView
            name={{ ios: 'plus', android: 'add' }}
            size={24}
            tintColor={colors.onAccent}
          />
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { gap: spacing.sm, paddingVertical: spacing.sm },
  chips: { gap: spacing.sm },
  chip: {
    minHeight: 40,
    justifyContent: 'center',
    paddingHorizontal: spacing.md,
    borderRadius: radius.full,
    backgroundColor: colors.surface,
  },
  chipSelected: { backgroundColor: colors.accent },
  chipText: { color: colors.text, fontSize: fontSize.small },
  chipTextSelected: { color: colors.onAccent, fontWeight: '600' },
  inputRow: { flexDirection: 'row', gap: spacing.sm },
  input: {
    flex: 1,
    minHeight: touchSize,
    paddingHorizontal: spacing.md,
    borderRadius: radius.md,
    backgroundColor: colors.surface,
    color: colors.text,
    fontSize: fontSize.body,
  },
  add: {
    width: touchSize,
    height: touchSize,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radius.md,
    backgroundColor: colors.accent,
  },
});
