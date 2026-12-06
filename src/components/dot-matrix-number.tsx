import { StyleSheet, View } from 'react-native';

import { GlassTheme } from '@/constants/glass-theme';

const glyphs: Record<string, string[]> = {
  '0': ['01110', '10001', '10011', '10101', '11001', '10001', '01110'],
  '1': ['00100', '01100', '00100', '00100', '00100', '00100', '01110'],
  '2': ['01110', '10001', '00001', '00010', '00100', '01000', '11111'],
  '3': ['11110', '00001', '00001', '01110', '00001', '00001', '11110'],
  '4': ['00010', '00110', '01010', '10010', '11111', '00010', '00010'],
  '5': ['11111', '10000', '10000', '11110', '00001', '00001', '11110'],
  '6': ['01110', '10000', '10000', '11110', '10001', '10001', '01110'],
  '7': ['11111', '00001', '00010', '00100', '01000', '01000', '01000'],
  '8': ['01110', '10001', '10001', '01110', '10001', '10001', '01110'],
  '9': ['01110', '10001', '10001', '01111', '00001', '00001', '01110'],
  '-': ['00000', '00000', '00000', '11111', '00000', '00000', '00000'],
};

export function DotMatrixNumber({ value }: { value: number | undefined }) {
  const characters = String(value ?? '-').split('');
  const dotSize = characters.length > 2 ? 7 : 10;

  return (
    <View
      accessible
      accessibilityLabel={value == null ? 'Andar desconhecido' : `Andar atual: ${value}`}
      style={styles.number}>
      {characters.map((character, index) => (
        <View key={index} style={styles.glyph} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
          {(glyphs[character] ?? glyphs['-']).map((row, rowIndex) => (
            <View key={rowIndex} style={styles.row}>
              {row.split('').map((dot, columnIndex) => (
                <View
                  key={columnIndex}
                  style={[
                    styles.dot,
                    { width: dotSize, height: dotSize, borderRadius: dotSize / 2 },
                    dot === '1' && styles.lit,
                  ]}
                />
              ))}
            </View>
          ))}
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  number: { flexDirection: 'row', gap: 10, flexShrink: 1 },
  glyph: { gap: 4 },
  row: { flexDirection: 'row', gap: 4 },
  dot: { backgroundColor: 'rgba(177, 199, 230, 0.055)' },
  lit: { backgroundColor: GlassTheme.colors.text, boxShadow: '0 0 5px rgba(164, 188, 223, 0.32)' },
});
