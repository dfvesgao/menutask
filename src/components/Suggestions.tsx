import { SymbolView } from 'expo-symbols';
import { ScrollView, StyleSheet, Text, View } from 'react-native';

import type { ProductStats } from '@/domain/stats';
import { colors, fontSize, radius, spacing } from '@/theme';

import { Touchable } from './Touchable';

type Props = { products: ProductStats[]; onAdd: (product: ProductStats) => void };

/** "Sueles comprar": lo que ya tocaría comprar, para añadirlo con un toque. */
export function Suggestions({ products, onAdd }: Props) {
  if (products.length === 0) return null;
  return (
    <View style={styles.container}>
      <Text style={styles.title}>Sueles comprar</Text>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        style={styles.scroll}
        contentContainerStyle={styles.chips}>
        {products.map((product) => (
          <Touchable
            key={product.productId}
            style={styles.chip}
            onPress={() => onAdd(product)}
            accessibilityRole="button"
            accessibilityLabel={`Añadir ${product.name}`}>
            <SymbolView
              name={{ ios: 'plus', android: 'add' }}
              size={18}
              tintColor={colors.accent}
            />
            <Text style={styles.text}>{product.name}</Text>
          </Touchable>
        ))}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { gap: spacing.sm, marginTop: spacing.sm },
  title: { color: colors.textMuted, fontSize: fontSize.small, fontWeight: '600' },
  scroll: { flexGrow: 0, marginHorizontal: -spacing.md },
  chips: { gap: spacing.sm, paddingHorizontal: spacing.md },
  chip: {
    minHeight: 40,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    paddingLeft: spacing.sm,
    paddingRight: spacing.md,
    borderRadius: radius.full,
    borderWidth: 1,
    borderColor: colors.surfaceActive,
  },
  text: { color: colors.text, fontSize: fontSize.small },
});
