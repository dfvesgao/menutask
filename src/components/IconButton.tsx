import { SymbolView, type SymbolViewProps } from 'expo-symbols';
import { StyleSheet } from 'react-native';

import { colors, touchSize } from '@/theme';

import { Touchable } from './Touchable';

type Props = {
  icon: SymbolViewProps['name'];
  label: string;
  onPress: () => void;
  disabled?: boolean;
};

/** Botón de solo icono. `label` es lo que dice el lector de pantalla. */
export function IconButton({ icon, label, onPress, disabled = false }: Props) {
  return (
    <Touchable
      style={[styles.button, disabled && styles.disabled]}
      onPress={onPress}
      disabled={disabled}
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ disabled }}>
      <SymbolView name={icon} size={22} tintColor={colors.textMuted} />
    </Touchable>
  );
}

const styles = StyleSheet.create({
  button: { width: 40, height: touchSize, alignItems: 'center', justifyContent: 'center' },
  disabled: { opacity: 0.3 },
});
