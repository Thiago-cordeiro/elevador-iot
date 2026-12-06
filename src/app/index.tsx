import { Image } from 'expo-image';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { DotMatrixNumber } from '@/components/dot-matrix-number';
import { FloorButton } from '@/components/floor-button';
import { GlassScene, GlassSurface } from '@/components/glass-surface';
import { elevatorConfig } from '@/config/elevator';
import { GlassTheme } from '@/constants/glass-theme';
import { useElevator } from '@/hooks/use-elevator';

export default function HomeScreen() {
  const { status, error, isSubmitting, selectFloor } = useElevator();
  const currentFloor = status?.currentFloor;
  const targetFloor = status?.targetFloor;
  const isMoving = targetFloor != null;
  const goingUp = currentFloor != null && targetFloor != null && targetFloor > currentFloor;
  const message = error
    ? error
    : isSubmitting
      ? 'Enviando solicitação…'
      : isMoving
        ? `${goingUp ? 'Subindo' : 'Descendo'} para o ${targetFloor}º andar`
        : status
          ? 'Pronto para partir'
          : 'Conectando ao elevador…';

  return (
    <GlassScene background={
      <>
        <Image
          source={require('../../assets/images/background.jpg')}
          style={StyleSheet.absoluteFill}
          contentFit="cover"
          accessible={false}
        />
        <View style={[StyleSheet.absoluteFill, styles.backgroundShade]} />
      </>
    }>
      <SafeAreaView style={styles.screen}>
        <ScrollView contentContainerStyle={styles.scroll}>
          <View style={styles.content}>
            <View style={styles.header}>
              <Text style={styles.title} accessibilityRole="header">Elevador</Text>
            </View>

            <GlassSurface style={styles.display}>
              <View style={styles.displayHeader}>
                <Text style={styles.eyebrow}>ANDAR ATUAL</Text>
                <View style={styles.liveBadge}>
                  <View style={[styles.dot, error ? styles.dotError : !status ? styles.dotWaiting : styles.dotOnline]} />
                  <Text style={styles.liveText}>{error ? 'SEM CONEXÃO' : status ? 'AO VIVO' : 'CONECTANDO'}</Text>
                </View>
              </View>

              <View style={styles.readout}>
                <DotMatrixNumber value={currentFloor} />
                <View style={styles.direction} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
                  <View style={[styles.directionPill, isMoving && goingUp && styles.directionActive]}>
                    <Text style={[styles.arrow, isMoving && goingUp && styles.arrowActive]}>↑</Text>
                  </View>
                  <View style={[styles.directionPill, isMoving && !goingUp && styles.directionActive]}>
                    <Text style={[styles.arrow, isMoving && !goingUp && styles.arrowActive]}>↓</Text>
                  </View>
                </View>
              </View>

              <View style={styles.displayFooter}>
                <Text style={[styles.statusText, error && styles.errorText]} accessibilityLiveRegion="polite">
                  {message}
                </Text>
                <View style={styles.statusMark} accessibilityElementsHidden>
                  <View style={[styles.statusLine, styles.statusLineShort]} />
                  <View style={styles.statusLine} />
                  <View style={[styles.statusLine, styles.statusLineShort]} />
                </View>
              </View>
            </GlassSurface>

            <View style={styles.controls}>
              <View style={styles.controlsHeader}>
                <Text style={styles.eyebrow} accessibilityRole="header">SELECIONE O ANDAR</Text>
              </View>
              {[...elevatorConfig.floors].reverse().map((floor) => {
                const isCurrentFloor = currentFloor === floor;
                const isTargetFloor = targetFloor === floor;
                const hint = isTargetFloor ? 'A caminho' : isCurrentFloor ? 'Você está aqui' : 'Toque para ir';
                return (
                  <View key={floor} style={styles.floorRow}>
                    <FloorButton
                      floor={floor}
                      selected={isMoving ? isTargetFloor : isCurrentFloor}
                      disabled={!status || !!error || isSubmitting || isMoving || isCurrentFloor}
                      hint={hint}
                      onPress={() => selectFloor(floor)}
                    />
                    <View style={styles.floorCaption}>
                      <Text style={styles.floorLabel}>{floor}º andar</Text>
                      <Text style={[styles.floorHint, (isCurrentFloor || isTargetFloor) && styles.activeHint]}>{hint}</Text>
                    </View>
                    <View style={[styles.floorIndicator, isCurrentFloor && styles.floorIndicatorActive]} />
                  </View>
                );
              })}
            </View>
          </View>
        </ScrollView>
      </SafeAreaView>
    </GlassScene>
  );
}

const { colors } = GlassTheme;
const styles = StyleSheet.create({
  screen: { flex: 1 },
  backgroundShade: { backgroundColor: 'rgba(4, 9, 18, 0.18)' },
  scroll: { flexGrow: 1, alignItems: 'center', paddingHorizontal: 24, paddingVertical: 28 },
  content: { width: '100%', maxWidth: 400, flexGrow: 1, justifyContent: 'center' },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 12, marginBottom: 24, paddingHorizontal: 4 },
  title: { color: colors.text, fontSize: 27, fontWeight: '500', letterSpacing: -1 },
  floorCount: { paddingHorizontal: 11, paddingVertical: 7, borderRadius: 20, borderWidth: 1, borderColor: 'rgba(177, 199, 230, 0.22)', backgroundColor: 'rgba(8, 17, 32, 0.26)' },
  floorCountText: { color: colors.secondary, fontSize: 9, fontWeight: '500', letterSpacing: 1.2 },
  display: { padding: 24 },
  displayHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 8, flexWrap: 'wrap' },
  eyebrow: { color: colors.secondary, fontSize: 10, fontWeight: '500', letterSpacing: 1.8 },
  liveBadge: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 8, paddingVertical: 5, borderRadius: 12, backgroundColor: 'rgba(177, 199, 230, 0.09)' },
  liveText: { color: colors.secondary, fontSize: 8, fontWeight: '500', letterSpacing: 0.8 },
  dot: { width: 5, height: 5, borderRadius: 3 },
  dotOnline: { backgroundColor: colors.accent, boxShadow: '0 0 6px rgba(164, 188, 223, 0.55)' },
  dotError: { backgroundColor: colors.error },
  dotWaiting: { backgroundColor: colors.muted },
  readout: { minHeight: 158, paddingVertical: 24, flexDirection: 'row', justifyContent: 'center', alignItems: 'center', gap: 32 },
  direction: { gap: 8 },
  directionPill: { width: 34, height: 34, alignItems: 'center', justifyContent: 'center', borderRadius: 17, backgroundColor: 'rgba(177, 199, 230, 0.05)', borderWidth: 1, borderColor: 'rgba(177, 199, 230, 0.08)' },
  directionActive: { backgroundColor: 'rgba(85, 119, 168, 0.16)', borderColor: 'rgba(164, 188, 223, 0.4)' },
  arrow: { color: '#8C9BAF', fontSize: 23, lineHeight: 28 },
  arrowActive: { color: colors.accent },
  displayFooter: { borderTopWidth: 1, borderColor: 'rgba(177, 199, 230, 0.16)', paddingTop: 16, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 12 },
  statusText: { color: colors.secondary, fontSize: 12, lineHeight: 18, flexShrink: 1 },
  errorText: { color: colors.error },
  statusMark: { flexDirection: 'row', alignItems: 'center', gap: 3 },
  statusLine: { height: 14, width: 3, borderRadius: 2, backgroundColor: 'rgba(164, 188, 223, 0.5)' },
  statusLineShort: { height: 7 },
  controls: { paddingHorizontal: 8, paddingTop: 28, gap: 18 },
  controlsHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8, flexWrap: 'wrap', marginBottom: 3 },
  controlHint: { color: colors.muted, fontSize: 10 },
  floorRow: { flexDirection: 'row', alignItems: 'center', gap: 22 },
  floorCaption: { flex: 1, gap: 6 },
  floorLabel: { color: colors.text, fontSize: 18, fontWeight: '400', letterSpacing: -0.3 },
  floorHint: { color: colors.secondary, fontSize: 12, lineHeight: 18 },
  activeHint: { color: colors.accent },
  floorIndicator: { width: 6, height: 6, borderRadius: 3, backgroundColor: 'rgba(177, 199, 230, 0.2)' },
  floorIndicatorActive: { backgroundColor: colors.accent, boxShadow: '0 0 8px rgba(164, 188, 223, 0.4)' },
  footer: { flexDirection: 'row', alignItems: 'center', gap: 12, marginTop: 30, paddingHorizontal: 8 },
  footerLine: { height: 1, flex: 1, backgroundColor: 'rgba(177, 199, 230, 0.16)' },
  footerText: { color: colors.muted, fontSize: 8, letterSpacing: 1.2, textAlign: 'center', flexShrink: 1 },
});
