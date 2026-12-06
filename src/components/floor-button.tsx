import { Pressable, StyleSheet, Text, View } from 'react-native';

import { GlassSurface } from '@/components/glass-surface';
import { GlassTheme } from '@/constants/glass-theme';

type Props = {
  floor: number;
  selected: boolean;
  disabled: boolean;
  hint?: string;
  onPress: () => void;
};

export function FloorButton({ floor, selected, disabled, hint, onPress }: Props) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`Ir para o ${floor}º andar`}
      accessibilityHint={hint}
      accessibilityState={{ selected, disabled }}
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [styles.button, pressed && styles.pressed]}>
      <GlassSurface radius={GlassTheme.radius.button} selected={selected} interactive style={styles.face}>
        <View style={[styles.innerRing, selected && styles.selectedInnerRing]} />
        <Text style={[styles.number, selected && styles.selectedNumber, disabled && !selected && styles.disabledNumber]}>{floor}</Text>
        {selected && <View style={styles.selectionDot} />}
      </GlassSurface>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: { width: 88, height: 88, borderRadius: GlassTheme.radius.button },
  face: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  innerRing: { position: 'absolute', inset: 6, borderRadius: 38, borderWidth: 1, borderColor: 'rgba(177, 199, 230, 0.09)' },
  selectedInnerRing: { borderColor: 'rgba(164, 188, 223, 0.3)' },
  number: { color: GlassTheme.colors.text, fontSize: 31, fontWeight: '400', fontVariant: ['tabular-nums'] },
  selectedNumber: { color: GlassTheme.colors.accent },
  disabledNumber: { color: GlassTheme.colors.muted },
  selectionDot: { position: 'absolute', bottom: 13, width: 4, height: 4, borderRadius: 2, backgroundColor: GlassTheme.colors.accent },
  pressed: { transform: [{ scale: 0.95 }] },
});
