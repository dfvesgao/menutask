import type { PropsWithChildren, ReactNode } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { SafeAreaView, type Edge } from 'react-native-safe-area-context';

import { colors, fontSize, spacing } from '@/theme';

/** Las pestañas ya reservan el margen de abajo. */
const TAB_EDGES: Edge[] = ['top', 'left', 'right'];

type Props = PropsWithChildren<{
  title: string;
  subtitle?: string;
  /** Botón a la derecha del título. */
  action?: ReactNode;
  edges?: Edge[];
}>;

/** Marco común: fondo, márgenes seguros (cámara, barra de estado) título y, si hace falta, subtítulo. */
export function Screen({ title, subtitle, action, edges = TAB_EDGES, children }: Props) {
  return (
    <SafeAreaView style={styles.container} edges={edges}>
      <View style={styles.header}>
        <View style={styles.titles}>
          <Text style={styles.title} accessibilityRole="header">
            {title}
          </Text>
          {subtitle && <Text style={styles.subtitle}>{subtitle}</Text>}
        </View>
        {action}
      </View>
      {children}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background, paddingHorizontal: spacing.md },
  header: { flexDirection: 'row', alignItems: 'center', marginVertical: spacing.md },
  titles: { flex: 1 },
  title: { color: colors.text, fontSize: fontSize.title, fontWeight: '700' },
  subtitle: { color: colors.textMuted, fontSize: fontSize.body },
});
