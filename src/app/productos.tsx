import { router } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useCallback, useEffect, useState } from 'react';
import {
  Alert,
  FlatList,
  KeyboardAvoidingView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';

import { Button } from '@/components/Button';
import { Screen } from '@/components/Screen';
import { Touchable } from '@/components/Touchable';
import { getProducts, mergeProducts, renameProduct, type Product } from '@/db/products';
import { nameKey } from '@/domain/normalize';
import { showError } from '@/hooks/showError';
import { colors, fontSize, radius, spacing, touchSize } from '@/theme';

function confirmMerge(from: Product, into: Product): Promise<boolean> {
  return new Promise((resolve) => {
    Alert.alert(
      `¿Unir «${from.name}» en «${into.name}»?`,
      `Todas sus listas, también las pasadas, pasarán a llamarse «${into.name}». Escribir «${from.name}» llevará a «${into.name}».`,
      [
        { text: 'Cancelar', style: 'cancel', onPress: () => resolve(false) },
        { text: 'Unir', onPress: () => resolve(true) },
      ],
      { cancelable: true, onDismiss: () => resolve(false) },
    );
  });
}

/** Renombrar productos y fusionar los repetidos, para que las estadísticas cuenten bien. */
export default function ProductosScreen() {
  const db = useSQLiteContext();
  const [products, setProducts] = useState<Product[]>([]);
  const [search, setSearch] = useState('');
  const [selected, setSelected] = useState<Product | null>(null);
  const [newName, setNewName] = useState('');
  const [merging, setMerging] = useState<Product | null>(null);

  const load = useCallback(() => getProducts(db).then(setProducts).catch(showError), [db]);
  useEffect(() => {
    load();
  }, [load]);

  const close = () => {
    setSelected(null);
    setMerging(null);
  };
  const change = (action: () => Promise<void>) =>
    action()
      .then(close)
      .catch(showError)
      .finally(load);

  const pick = (product: Product) => {
    if (!merging) {
      setSelected(selected?.id === product.id ? null : product);
      setNewName(product.name);
      return;
    }
    if (product.id === merging.id) return;
    confirmMerge(merging, product).then((ok) => {
      if (ok) change(() => mergeProducts(db, merging.id, product.id));
    });
  };

  const query = nameKey(search);
  const visible = products.filter((product) => nameKey(product.name).includes(query));

  return (
    <Screen title="Productos" edges={['top', 'left', 'right', 'bottom']}>
      <KeyboardAvoidingView behavior="padding" style={styles.flex}>
        {merging ? (
          <View style={styles.banner}>
            <Text style={styles.bannerText}>
              Toca el producto en el que quieres unir «{merging.name}».
            </Text>
            <Button label="Cancelar" secondary onPress={close} />
          </View>
        ) : (
          <TextInput
            style={styles.input}
            value={search}
            onChangeText={setSearch}
            placeholder="Buscar"
            placeholderTextColor={colors.textMuted}
            autoCorrect={false}
            accessibilityLabel="Buscar producto"
          />
        )}
        <FlatList
          data={visible}
          keyExtractor={(product) => String(product.id)}
          keyboardShouldPersistTaps="handled"
          contentContainerStyle={styles.content}
          renderItem={({ item: product }) => (
            <View style={styles.product}>
              <Touchable
                style={styles.row}
                onPress={() => pick(product)}
                accessibilityRole="button"
                accessibilityLabel={product.name}>
                <Text style={[styles.name, merging?.id === product.id && styles.mergingName]}>
                  {product.name}
                </Text>
                <Text style={styles.note}>
                  {product.weeks === 1 ? '1 semana' : `${product.weeks} semanas`}
                </Text>
              </Touchable>
              {selected?.id === product.id && !merging && (
                <View style={styles.editor}>
                  <TextInput
                    style={styles.input}
                    value={newName}
                    onChangeText={setNewName}
                    accessibilityLabel={`Nuevo nombre de ${product.name}`}
                  />
                  <Button
                    label="Cambiar el nombre"
                    onPress={() => change(() => renameProduct(db, product.id, newName))}
                  />
                  <Button label="Fusionar con…" secondary onPress={() => setMerging(product)} />
                </View>
              )}
            </View>
          )}
        />
        <View style={styles.actions}>
          <Button label="Volver" secondary onPress={() => router.back()} />
        </View>
      </KeyboardAvoidingView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  content: { gap: spacing.xs, paddingVertical: spacing.sm },
  product: { borderRadius: radius.lg, backgroundColor: colors.surface },
  row: {
    minHeight: touchSize,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.sm,
    paddingHorizontal: spacing.md,
  },
  name: { flexShrink: 1, color: colors.text, fontSize: fontSize.body },
  mergingName: { color: colors.accent, fontWeight: '600' },
  note: { color: colors.textMuted, fontSize: fontSize.small },
  editor: { gap: spacing.sm, padding: spacing.md, paddingTop: 0 },
  input: {
    minHeight: touchSize,
    paddingHorizontal: spacing.md,
    borderRadius: radius.md,
    backgroundColor: colors.surfaceActive,
    color: colors.text,
    fontSize: fontSize.body,
  },
  banner: { gap: spacing.sm },
  bannerText: { color: colors.text, fontSize: fontSize.body, lineHeight: 24 },
  actions: { paddingVertical: spacing.sm },
});
