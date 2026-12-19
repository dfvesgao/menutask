import type { PropsWithChildren } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { SafeAreaView, type Edge } from 'react-native-safe-area-context';

import { colors, fontSize, spacing } from '@/theme';

/** Las pestañas ya reservan el margen de abajo. */
const TAB_EDGES: Edge[] = ['top', 'left', 'right'];

type Props = PropsWithChildren<{ title: string; subtitle?: string; edges?: Edge[] }>;

/** Marco común: fondo, márgenes seguros (cámara, barra de estado) título y, si hace falta, subtítulo. */
export function Screen({ title, subtitle, edges = TAB_EDGES, children }: Props) {
  return (
    <SafeAreaView style={styles.container} edges={edges}>
      <View style={styles.header}>
        <Text style={styles.title} accessibilityRole="header">
          {title}
        </Text>
        {subtitle && <Text style={styles.subtitle}>{subtitle}</Text>}
      </View>
      {children}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background, paddingHorizontal: spacing.md },
  header: { marginVertical: spacing.md },
  title: { color: colors.text, fontSize: fontSize.title, fontWeight: '700' },
  subtitle: { color: colors.textMuted, fontSize: fontSize.body },
});
