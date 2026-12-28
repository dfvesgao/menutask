import { router } from 'expo-router';
import { SymbolView } from 'expo-symbols';
import { useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';

import { Button } from '@/components/Button';
import { Screen } from '@/components/Screen';
import { Touchable } from '@/components/Touchable';
import { isTutorialHidden, setTutorialHidden } from '@/db/preferences';
import { TUTORIAL } from '@/domain/tutorial';
import { colors, fontSize, radius, spacing, touchSize } from '@/theme';

/** Recorrido de bienvenida: sale al abrir la app hasta que se marca "No volver a mostrar". */
export default function AyudaScreen() {
  const [index, setIndex] = useState(0);
  const [hidden, setHidden] = useState(isTutorialHidden);
  const step = TUTORIAL[index];
  const last = index === TUTORIAL.length - 1;

  const toggleHidden = () => {
    setTutorialHidden(!hidden);
    setHidden(!hidden);
  };

  return (
    <Screen title="Cómo funciona" edges={['top', 'left', 'right', 'bottom']}>
      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.icon}>
          <SymbolView name={step.icon} size={56} tintColor={colors.accent} />
        </View>
        <Text style={styles.counter}>
          {index + 1} de {TUTORIAL.length}
        </Text>
        <Text style={styles.title} accessibilityRole="header">
          {step.title}
        </Text>
        <Text style={styles.text}>{step.text}</Text>
        <View style={styles.dots}>
          {TUTORIAL.map((item, dot) => (
            <View key={item.title} style={[styles.dot, dot === index && styles.dotActive]} />
          ))}
        </View>
      </ScrollView>
      <Touchable
        style={styles.check}
        onPress={toggleHidden}
        accessibilityRole="checkbox"
        accessibilityState={{ checked: hidden }}>
        <SymbolView
          name={
            hidden
              ? { ios: 'checkmark.square.fill', android: 'check_box' }
              : { ios: 'square', android: 'check_box_outline_blank' }
          }
          size={24}
          tintColor={hidden ? colors.accent : colors.textMuted}
        />
        <Text style={styles.checkText}>No volver a mostrar al abrir la app</Text>
      </Touchable>
      <View style={styles.actions}>
        <View style={styles.action}>
          {index === 0 ? (
            <Button label="Saltar" secondary onPress={() => router.back()} />
          ) : (
            <Button label="Atrás" secondary onPress={() => setIndex(index - 1)} />
          )}
        </View>
        <View style={styles.action}>
          <Button
            label={last ? 'Empezar' : 'Siguiente'}
            onPress={() => (last ? router.back() : setIndex(index + 1))}
          />
        </View>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: { flexGrow: 1, alignItems: 'center', justifyContent: 'center', gap: spacing.md },
  icon: {
    width: 112,
    height: 112,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radius.full,
    backgroundColor: colors.surface,
  },
  counter: { color: colors.textMuted, fontSize: fontSize.small },
  title: {
    color: colors.text,
    fontSize: fontSize.title,
    fontWeight: '700',
    textAlign: 'center',
  },
  text: {
    color: colors.text,
    fontSize: fontSize.body,
    lineHeight: 26,
    textAlign: 'center',
    paddingHorizontal: spacing.sm,
  },
  dots: { flexDirection: 'row', gap: spacing.sm, marginTop: spacing.sm },
  dot: { width: 8, height: 8, borderRadius: 4, backgroundColor: colors.surfaceActive },
  dotActive: { width: 24, backgroundColor: colors.accent },
  check: {
    minHeight: touchSize,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  checkText: { color: colors.text, fontSize: fontSize.body },
  actions: { flexDirection: 'row', gap: spacing.sm, paddingVertical: spacing.sm },
  action: { flex: 1 },
});
