import { useEffect } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import type { Notice } from '@/hooks/useShoppingList';
import { colors, fontSize, radius, spacing, touchSize } from '@/theme';

import { Touchable } from './Touchable';

const VISIBLE_MS = 5000;

/** Aviso que se cierra solo, con "Deshacer" cuando la acción lo permite. */
export function Snackbar({ notice, onDismiss }: { notice: Notice; onDismiss: () => void }) {
  useEffect(() => {
    const timer = setTimeout(onDismiss, VISIBLE_MS);
    return () => clearTimeout(timer);
  }, [notice, onDismiss]);

  return (
    <View style={styles.container} accessibilityLiveRegion="polite">
      <Text style={styles.message} numberOfLines={2}>
        {notice.message}
      </Text>
      {notice.undo && (
        <Touchable style={styles.action} accessibilityRole="button" onPress={notice.undo}>
          <Text style={styles.actionText}>Deshacer</Text>
        </Touchable>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: spacing.sm,
    minHeight: touchSize,
    flexDirection: 'row',
    alignItems: 'center',
    paddingLeft: spacing.md,
    borderRadius: radius.md,
    backgroundColor: colors.surfaceActive,
  },
  message: { flex: 1, color: colors.text, fontSize: fontSize.body, paddingVertical: spacing.sm },
  action: { minHeight: touchSize, justifyContent: 'center', paddingHorizontal: spacing.md },
  actionText: { color: colors.accent, fontSize: fontSize.body, fontWeight: '600' },
});
