import { SymbolView } from 'expo-symbols';
import { useState } from 'react';
import { KeyboardAvoidingView, StyleSheet, View } from 'react-native';

import { MenuEditor } from '@/components/MenuEditor';
import { Screen } from '@/components/Screen';
import { Segmented } from '@/components/Segmented';
import { ShoppingList } from '@/components/ShoppingList';
import { Touchable } from '@/components/Touchable';
import { weekLabel } from '@/domain/week';
import { showError } from '@/hooks/showError';
import { useBoardPhoto } from '@/hooks/useBoardPhoto';
import { useWeek } from '@/hooks/useWeek';
import { colors, radius, spacing, touchSize } from '@/theme';

const VIEWS = ['Compra', 'Menú'] as const;

export default function ListaScreen() {
  const week = useWeek();
  const readBoard = useBoardPhoto();
  const [view, setView] = useState<(typeof VIEWS)[number]>('Compra');

  return (
    <Screen title="Lista" subtitle={week ? weekLabel(week.startsOn) : ' '}>
      <View style={styles.toolbar}>
        <Segmented options={VIEWS} value={view} onChange={setView} />
        <Touchable
          style={styles.photo}
          onPress={() => readBoard().catch(showError)}
          accessibilityRole="button"
          accessibilityLabel="Leer la pizarra con una foto">
          <SymbolView
            name={{ ios: 'camera', android: 'photo_camera' }}
            size={24}
            tintColor={colors.accent}
          />
        </Touchable>
      </View>
      <KeyboardAvoidingView behavior="padding" style={styles.content}>
        {week &&
          (view === 'Compra' ? (
            <ShoppingList key={week.id} weekId={week.id} />
          ) : (
            <MenuEditor key={week.id} weekId={week.id} today={week.today} />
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
