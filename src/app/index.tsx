import { KeyboardAvoidingView, StyleSheet } from 'react-native';

import { Screen } from '@/components/Screen';
import { ShoppingList } from '@/components/ShoppingList';
import { useWeekId } from '@/hooks/useWeekId';

export default function ListaScreen() {
  const weekId = useWeekId();
  return (
    <Screen title="Lista">
      <KeyboardAvoidingView behavior="padding" style={styles.content}>
        {weekId !== null && <ShoppingList key={weekId} weekId={weekId} />}
      </KeyboardAvoidingView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: { flex: 1 },
});
