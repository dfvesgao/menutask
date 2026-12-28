import { router } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useCallback, useEffect, useState } from 'react';
import { KeyboardAvoidingView, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';

import { Button } from '@/components/Button';
import { Card } from '@/components/Card';
import { IconButton } from '@/components/IconButton';
import { Screen } from '@/components/Screen';
import {
  addStore,
  getStores,
  moveStore,
  renameStore,
  setArchived,
  type Store,
} from '@/db/stores';
import { showError } from '@/hooks/showError';
import { colors, fontSize, radius, spacing, touchSize } from '@/theme';

/** Añadir, renombrar, ordenar y archivar los sitios de la compra. */
export default function SitiosScreen() {
  const db = useSQLiteContext();
  const [stores, setStores] = useState<Store[]>([]);
  const [newName, setNewName] = useState('');

  const load = useCallback(() => getStores(db).then(setStores).catch(showError), [db]);
  useEffect(() => {
    load();
  }, [load]);

  /** Guarda un cambio y vuelve a leer. Si falla, también vuelve a leer: deshace lo escrito. */
  const change = (action: () => Promise<void>) => action().catch(showError).finally(load);

  const active = stores.filter((store) => !store.archived && !store.is_fixed);
  const fixed = stores.filter((store) => store.is_fixed);
  const archived = stores.filter((store) => store.archived);

  return (
    <Screen title="Sitios" edges={['top', 'left', 'right', 'bottom']}>
      <KeyboardAvoidingView behavior="padding" style={styles.flex}>
        <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={styles.content}>
          <Card>
            {active.map((store, index) => (
              <View key={`${store.id}-${store.name}`} style={styles.row}>
                <TextInput
                  style={[styles.input, styles.flex]}
                  defaultValue={store.name}
                  onEndEditing={({ nativeEvent }) => {
                    if (nativeEvent.text !== store.name) {
                      change(() => renameStore(db, store.id, nativeEvent.text));
                    }
                  }}
                  accessibilityLabel={`Nombre de ${store.name}`}
                />
                <IconButton
                  icon={{ ios: 'arrow.up', android: 'arrow_upward' }}
                  label={`Subir ${store.name}`}
                  disabled={index === 0}
                  onPress={() => change(() => moveStore(db, store.id, -1))}
                />
                <IconButton
                  icon={{ ios: 'arrow.down', android: 'arrow_downward' }}
                  label={`Bajar ${store.name}`}
                  disabled={index === active.length - 1}
                  onPress={() => change(() => moveStore(db, store.id, 1))}
                />
                <IconButton
                  icon={{ ios: 'archivebox', android: 'archive' }}
                  label={`Archivar ${store.name}`}
                  onPress={() => change(() => setArchived(db, store.id, true))}
                />
              </View>
            ))}
            {fixed.map((store) => (
              <View key={store.id} style={styles.fixedRow}>
                <Text style={styles.name}>{store.name}</Text>
                <Text style={styles.note}>Siempre al final</Text>
              </View>
            ))}
          </Card>
          {archived.length > 0 && (
            <Card title="Archivados">
              <Text style={styles.note}>
                No salen en la lista, pero el historial y las estadísticas los conservan.
              </Text>
              {archived.map((store) => (
                <View key={store.id} style={styles.row}>
                  <Text style={[styles.name, styles.flex]}>{store.name}</Text>
                  <IconButton
                    icon={{ ios: 'arrow.uturn.backward', android: 'unarchive' }}
                    label={`Recuperar ${store.name}`}
                    onPress={() => change(() => setArchived(db, store.id, false))}
                  />
                </View>
              ))}
            </Card>
          )}
          <Card title="Añadir un sitio">
            <TextInput
              style={styles.input}
              value={newName}
              onChangeText={setNewName}
              placeholder="Panadería"
              placeholderTextColor={colors.textMuted}
              onSubmitEditing={() => change(() => addStore(db, newName).then(() => setNewName('')))}
              accessibilityLabel="Nombre del sitio nuevo"
            />
            <Button
              label="Añadir"
              onPress={() => change(() => addStore(db, newName).then(() => setNewName('')))}
            />
          </Card>
        </ScrollView>
        <View style={styles.actions}>
          <Button label="Volver" secondary onPress={() => router.back()} />
        </View>
      </KeyboardAvoidingView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  content: { gap: spacing.sm, paddingBottom: spacing.md },
  row: { flexDirection: 'row', alignItems: 'center', gap: spacing.xs },
  fixedRow: {
    minHeight: touchSize,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.md,
  },
  input: {
    minHeight: touchSize,
    paddingHorizontal: spacing.md,
    borderRadius: radius.md,
    backgroundColor: colors.background,
    color: colors.text,
    fontSize: fontSize.body,
  },
  name: { color: colors.text, fontSize: fontSize.body },
  note: { color: colors.textMuted, fontSize: fontSize.small },
  actions: { paddingVertical: spacing.sm },
});
