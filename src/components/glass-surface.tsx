import { BlurTargetView, BlurView } from 'expo-blur';
import { GlassView, isGlassEffectAPIAvailable, isLiquidGlassAvailable } from 'expo-glass-effect';
import { createContext, type ComponentRef, type ReactNode, type RefObject, useContext, useEffect, useRef, useState } from 'react';
import { AccessibilityInfo, Platform, StyleSheet, View, type ViewProps } from 'react-native';

import { GlassTheme } from '@/constants/glass-theme';

const nativeGlassAvailable =
  Platform.OS === 'ios' && isGlassEffectAPIAvailable() && isLiquidGlassAvailable();

const GlassContext = createContext<{
  blurTarget?: RefObject<ComponentRef<typeof View> | null>;
  reduceTransparency: boolean;
}>({ reduceTransparency: false });

/** All fallback surfaces share one background capture on Android. */
export function GlassScene({ background, children }: { background: ReactNode; children: ReactNode }) {
  const blurTarget = useRef<ComponentRef<typeof View> | null>(null);
  const [reduceTransparency, setReduceTransparency] = useState(false);

  useEffect(() => {
    if (Platform.OS !== 'ios') return;
    let active = true;
    void AccessibilityInfo.isReduceTransparencyEnabled().then((enabled) => {
      if (active) setReduceTransparency(enabled);
    });
    const subscription = AccessibilityInfo.addEventListener('reduceTransparencyChanged', setReduceTransparency);
    return () => {
      active = false;
      subscription.remove();
    };
  }, []);

  return (
    <View style={styles.scene}>
      <BlurTargetView ref={blurTarget} style={StyleSheet.absoluteFill} pointerEvents="none" accessible={false}>
        {background}
      </BlurTargetView>
      <GlassContext.Provider value={{ blurTarget, reduceTransparency }}>
        {children}
      </GlassContext.Provider>
    </View>
  );
}

type Props = ViewProps & {
  radius?: number;
  selected?: boolean;
  interactive?: boolean;
};

export function GlassSurface({ children, style, radius = GlassTheme.radius.panel, selected = false, interactive = false, ...props }: Props) {
  const { blurTarget, reduceTransparency } = useContext(GlassContext);
  const useNativeGlass = nativeGlassAvailable && !reduceTransparency;

  return (
    <View {...props} style={[styles.surface, { borderRadius: radius }, selected && styles.selected, style]}>
      <View style={[StyleSheet.absoluteFill, styles.material, { borderRadius: radius - 1 }]}>
        {reduceTransparency ? (
          <View style={[StyleSheet.absoluteFill, styles.opaque, selected && styles.opaqueSelected]} />
        ) : useNativeGlass ? (
          <GlassView
            style={[StyleSheet.absoluteFill, { borderRadius: radius - 1 }]}
            glassEffectStyle="regular"
            colorScheme="dark"
            tintColor={selected ? 'rgba(22, 43, 74, 0.65)' : 'rgba(8, 17, 32, 0.55)'}
            isInteractive={interactive}
          />
        ) : (
          <>
            <BlurView
              style={StyleSheet.absoluteFill}
              blurTarget={blurTarget}
              blurMethod="dimezisBlurViewSdk31Plus"
              intensity={35}
              tint="systemUltraThinMaterialDark"
            />
            <View style={[StyleSheet.absoluteFill, styles.sheen, selected && styles.selectedSheen]} />
          </>
        )}
      </View>
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  scene: { flex: 1, backgroundColor: '#060B14' },
  surface: {
    borderWidth: 1,
    borderColor: GlassTheme.colors.border,
    borderTopColor: 'rgba(198, 215, 239, 0.42)',
    borderLeftColor: 'rgba(198, 215, 239, 0.28)',
    boxShadow: '0 12px 30px rgba(0, 0, 0, 0.16), inset 0 1px 1px rgba(255, 255, 255, 0.12)',
  },
  material: { overflow: 'hidden' },
  sheen: {
    backgroundColor: 'rgba(6, 14, 28, 0.62)',
    backgroundImage: 'linear-gradient(135deg, rgba(135, 164, 205, 0.12), rgba(10, 20, 36, 0.04) 48%, rgba(33, 55, 88, 0.16))',
  },
  selected: {
    borderColor: 'rgba(124, 155, 199, 0.65)',
    borderTopColor: 'rgba(176, 200, 232, 0.8)',
    boxShadow: '0 0 24px rgba(64, 103, 161, 0.14), inset 0 1px 1px rgba(191, 212, 241, 0.2)',
  },
  selectedSheen: {
    backgroundColor: 'rgba(14, 29, 51, 0.72)',
    backgroundImage: 'linear-gradient(140deg, rgba(117, 151, 198, 0.22), rgba(15, 31, 54, 0.06) 60%, rgba(49, 79, 121, 0.2))',
  },
  opaque: { backgroundColor: '#0B1422' },
  opaqueSelected: { backgroundColor: '#162840' },
});
