import { SymbolView } from 'expo-symbols';
import { useRef, useState } from 'react';
import { SectionList, StyleSheet, Text, View, type TextInputInstance } from 'react-native';

import type { Item } from '@/db/items';
import { useShoppingList } from '@/hooks/useShoppingList';
import { colors, fontSize, radius, spacing, touchSize } from '@/theme';

import { ItemRow } from './ItemRow';
import { QuickEntry } from './QuickEntry';
import { Snackbar } from './Snackbar';
import { Suggestions } from './Suggestions';
import { Touchable } from './Touchable';

/** La compra de una semana, por sitios. Tocar un sitio lo elige para añadir productos. */
export function ShoppingList({ weekId }: { weekId: number }) {
  const { stores, suggested, notice, dismissNotice, add, addSpoken, addSuggestion, toggle, remove } =
    useShoppingList(weekId);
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
          ListHeaderComponent={<Suggestions products={suggested} onAdd={addSuggestion} />}
          renderSectionHeader={({ section }) => (
            <Touchable
              style={[styles.header, section.data.length === 0 && styles.cardEnd]}
              accessibilityRole="button"
              accessibilityLabel={`Escribir en ${section.name}`}
              onPress={() => {
                setChosenStoreId(section.id);
                inputRef.current?.focus();
              }}>
              <Text style={[styles.storeName, section.data.length === 0 && styles.muted]}>
                {section.name}
              </Text>
              {section.data.length > 0 ? (
                <Progress items={section.data} />
              ) : (
                <SymbolView
                  name={{ ios: 'plus', android: 'add' }}
                  size={20}
                  tintColor={colors.textMuted}
                />
              )}
            </Touchable>
          )}
          renderItem={({ item, index, section }) => (
            <View style={[styles.item, index === section.data.length - 1 && styles.cardEnd]}>
              <ItemRow item={item} onToggle={() => toggle(item)} onRemove={() => remove(item)} />
            </View>
          )}
        />
        {notice && <Snackbar notice={notice} onDismiss={dismissNotice} />}
      </View>
      <QuickEntry
        stores={stores}
        storeId={storeId}
        onSelectStore={setChosenStoreId}
        onAdd={(text) => add(storeId, text)}
        onDictate={(text) => addSpoken(storeId, text)}
        inputRef={inputRef}
      />
    </View>
  );
}

/** Comprados de un sitio. En verde cuando ya está todo. */
function Progress({ items }: { items: Item[] }) {
  const bought = items.filter((item) => item.checked_at).length;
  const done = bought === items.length;
  return (
    <View style={[styles.progress, done && styles.progressDone]}>
      <Text style={[styles.progressText, done && styles.progressTextDone]}>
        {`${bought}/${items.length}`}
      </Text>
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
    paddingHorizontal: spacing.md,
    borderTopLeftRadius: radius.lg,
    borderTopRightRadius: radius.lg,
    backgroundColor: colors.surface,
  },
  // Cada fila tapa un píxel de la siguiente: si no, al redondear la altura asoma una raya del fondo.
  item: {
    paddingLeft: spacing.md,
    paddingBottom: 1,
    marginBottom: -1,
    backgroundColor: colors.surface,
  },
  cardEnd: { borderBottomLeftRadius: radius.lg, borderBottomRightRadius: radius.lg },
  muted: { color: colors.textMuted, fontWeight: '600' },
  storeName: { color: colors.text, fontSize: fontSize.section, fontWeight: '700' },
  progress: {
    paddingHorizontal: spacing.sm,
    paddingVertical: 2,
    borderRadius: radius.full,
    backgroundColor: colors.surfaceActive,
  },
  progressDone: { backgroundColor: colors.accent },
  progressText: { color: colors.text, fontSize: fontSize.small, fontWeight: '600' },
  progressTextDone: { color: colors.onAccent },
});
