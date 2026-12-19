import { SymbolView } from 'expo-symbols';
import { useState } from 'react';
import { KeyboardAvoidingView, Pressable, StyleSheet, View } from 'react-native';

import { MenuEditor } from '@/components/MenuEditor';
import { Screen } from '@/components/Screen';
import { Segmented } from '@/components/Segmented';
import { ShoppingList } from '@/components/ShoppingList';
import { showError } from '@/hooks/showError';
import { useBoardPhoto } from '@/hooks/useBoardPhoto';
import { useWeekId } from '@/hooks/useWeekId';
import { colors, radius, spacing, touchSize } from '@/theme';

const VIEWS = ['Compra', 'Menú'] as const;

export default function ListaScreen() {
  const weekId = useWeekId();
  const readBoard = useBoardPhoto();
  const [view, setView] = useState<(typeof VIEWS)[number]>('Compra');

  return (
    <Screen title="Lista">
      <View style={styles.toolbar}>
        <Segmented options={VIEWS} value={view} onChange={setView} />
        <Pressable
          style={styles.photo}
          onPress={() => readBoard().catch(showError)}
          accessibilityRole="button"
          accessibilityLabel="Leer la pizarra con una foto">
          <SymbolView
            name={{ ios: 'camera', android: 'photo_camera' }}
            size={24}
            tintColor={colors.accent}
          />
        </Pressable>
      </View>
      <KeyboardAvoidingView behavior="padding" style={styles.content}>
        {weekId !== null &&
          (view === 'Compra' ? (
            <ShoppingList key={weekId} weekId={weekId} />
          ) : (
            <MenuEditor key={weekId} weekId={weekId} />
          ))}
      </KeyboardAvoidingView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  toolbar: { flexDirection: 'row', gap: spacing.sm, marginBottom: spacing.sm },
  photo: {
    width: touchSize,
    minHeight: touchSize,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radius.md,
    backgroundColor: colors.surface,
  },
  content: { flex: 1 },
});
