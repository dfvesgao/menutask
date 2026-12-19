import { useRef, useState } from 'react';
import { Pressable, SectionList, StyleSheet, Text, View, type TextInputInstance } from 'react-native';

import { useShoppingList } from '@/hooks/useShoppingList';
import { colors, fontSize, spacing, touchSize } from '@/theme';

import { ItemRow } from './ItemRow';
import { QuickEntry } from './QuickEntry';
import { Snackbar } from './Snackbar';

/** La compra de una semana, por sitios. Tocar un sitio lo elige para añadir productos. */
export function ShoppingList({ weekId }: { weekId: number }) {
  const { stores, notice, dismissNotice, add, toggle, remove } = useShoppingList(weekId);
  const [chosenStoreId, setChosenStoreId] = useState<number | null>(null);
  const inputRef = useRef<TextInputInstance>(null);

  if (stores.length === 0) return null;
  const storeId = chosenStoreId ?? stores[0].id;

  return (
    <View style={styles.container}>
      <View style={styles.container}>
        <SectionList
          sections={stores.map((store) => ({ ...store, data: store.items }))}
          keyExtractor={(item) => String(item.id)}
          keyboardShouldPersistTaps="handled"
          stickySectionHeadersEnabled={false}
          contentContainerStyle={styles.content}
          renderSectionHeader={({ section }) => (
            <Pressable
              style={styles.header}
              accessibilityRole="button"
              accessibilityLabel={`Escribir en ${section.name}`}
              onPress={() => {
                setChosenStoreId(section.id);
                inputRef.current?.focus();
              }}>
              <Text style={styles.storeName}>{section.name}</Text>
              {section.data.length > 0 && (
                <Text style={styles.progress}>
                  {section.data.filter((item) => item.checked_at).length}/{section.data.length}
                </Text>
              )}
            </Pressable>
          )}
          renderItem={({ item }) => (
            <ItemRow item={item} onToggle={() => toggle(item)} onRemove={() => remove(item)} />
          )}
        />
        {notice && <Snackbar notice={notice} onDismiss={dismissNotice} />}
      </View>
      <QuickEntry
        stores={stores}
        storeId={storeId}
        onSelectStore={setChosenStoreId}
        onAdd={(text) => add(storeId, text)}
        inputRef={inputRef}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  // Hueco al final para que el aviso no tape el último producto.
  content: { paddingBottom: touchSize + spacing.lg },
  header: {
    minHeight: touchSize,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: spacing.sm,
  },
  storeName: { color: colors.text, fontSize: fontSize.section, fontWeight: '700' },
  progress: { color: colors.accent, fontSize: fontSize.body, fontWeight: '600' },
});
