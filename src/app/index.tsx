import { useState } from 'react';
import { KeyboardAvoidingView, StyleSheet } from 'react-native';

import { MenuEditor } from '@/components/MenuEditor';
import { Screen } from '@/components/Screen';
import { Segmented } from '@/components/Segmented';
import { ShoppingList } from '@/components/ShoppingList';
import { useWeekId } from '@/hooks/useWeekId';

const VIEWS = ['Compra', 'Menú'] as const;

export default function ListaScreen() {
  const weekId = useWeekId();
  const [view, setView] = useState<(typeof VIEWS)[number]>('Compra');

  return (
    <Screen title="Lista">
      <Segmented options={VIEWS} value={view} onChange={setView} />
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
  content: { flex: 1 },
});
