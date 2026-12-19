import { SymbolView } from 'expo-symbols';
import { useState, type Ref } from 'react';
import { StyleSheet, TextInput, View, type TextInputInstance } from 'react-native';

import type { StoreSection } from '@/db/items';
import { colors, fontSize, radius, spacing, touchSize } from '@/theme';

import { StoreChips } from './StoreChips';
import { Touchable } from './Touchable';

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
      <StoreChips
        stores={stores}
        selectedId={storeId}
        onSelect={onSelectStore}
        action="Añadir en"
      />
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
        <Touchable
          style={styles.add}
          onPress={submit}
          accessibilityRole="button"
          accessibilityLabel="Añadir">
          <SymbolView
            name={{ ios: 'plus', android: 'add' }}
            size={24}
            tintColor={colors.onAccent}
          />
        </Touchable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { gap: spacing.sm, paddingVertical: spacing.sm },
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
