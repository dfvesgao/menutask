import { SymbolView } from 'expo-symbols';
import { useState, type Ref } from 'react';
import { StyleSheet, TextInput, View, type TextInputInstance } from 'react-native';

import type { StoreSection } from '@/db/items';
import { showError } from '@/hooks/showError';
import { useVoice } from '@/hooks/useVoice';
import { colors, fontSize, radius, spacing, touchSize } from '@/theme';

import { StoreChips } from './StoreChips';
import { Touchable } from './Touchable';

type Props = {
  stores: StoreSection[];
  storeId: number;
  onSelectStore: (storeId: number) => void;
  onAdd: (text: string) => void;
  /** Una frase dictada, que puede traer varios productos. */
  onDictate: (text: string) => void;
  inputRef: Ref<TextInputInstance>;
};

/**
 * Entrada rápida: elegir sitio, escribir y Enter; el teclado sigue abierto para el siguiente. O el
 * micrófono: cada pausa al hablar añade lo dicho.
 */
export function QuickEntry({ stores, storeId, onSelectStore, onAdd, onDictate, inputRef }: Props) {
  const [text, setText] = useState('');
  const voice = useVoice(onDictate);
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
          placeholder={
            voice.listening ? voice.partial || 'Escuchando… pausa entre productos' : 'Leche entera x3'
          }
          placeholderTextColor={colors.textMuted}
          accessibilityLabel="Producto"
        />
        <Touchable
          style={[styles.mic, voice.listening && styles.micOn]}
          onPress={() => (voice.listening ? voice.stop() : voice.start().catch(showError))}
          accessibilityRole="button"
          accessibilityLabel={voice.listening ? 'Dejar de dictar' : 'Dictar productos'}>
          <SymbolView
            name={
              voice.listening ? { ios: 'stop.fill', android: 'stop' } : { ios: 'mic', android: 'mic' }
            }
            size={24}
            tintColor={voice.listening ? colors.onAccent : colors.accent}
          />
        </Touchable>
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
  mic: {
    width: touchSize,
    height: touchSize,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radius.md,
    backgroundColor: colors.surface,
  },
  micOn: { backgroundColor: colors.warning },
  add: {
    width: touchSize,
    height: touchSize,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radius.md,
    backgroundColor: colors.accent,
  },
});
