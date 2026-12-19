import type { PropsWithChildren } from 'react';
import { StyleSheet, Text } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { colors, fontSize, spacing } from '@/theme';

type Props = PropsWithChildren<{ title: string }>;

/** Marco común: fondo, márgenes seguros (cámara, barra de estado) y título. */
export function Screen({ title, children }: Props) {
  return (
    <SafeAreaView style={styles.container} edges={['top', 'left', 'right']}>
      <Text style={styles.title} accessibilityRole="header">
        {title}
      </Text>
      {children}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background, paddingHorizontal: spacing.md },
  title: {
    color: colors.text,
    fontSize: fontSize.title,
    fontWeight: '700',
    marginVertical: spacing.md,
  },
});
