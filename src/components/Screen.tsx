import type { PropsWithChildren } from 'react';
import { StyleSheet, Text } from 'react-native';
import { SafeAreaView, type Edge } from 'react-native-safe-area-context';

import { colors, fontSize, spacing } from '@/theme';

/** Las pestañas ya reservan el margen de abajo. */
const TAB_EDGES: Edge[] = ['top', 'left', 'right'];

type Props = PropsWithChildren<{ title: string; edges?: Edge[] }>;

/** Marco común: fondo, márgenes seguros (cámara, barra de estado) y título. */
export function Screen({ title, edges = TAB_EDGES, children }: Props) {
  return (
    <SafeAreaView style={styles.container} edges={edges}>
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
