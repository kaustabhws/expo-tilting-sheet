import React, {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import { StyleSheet, Vibration, View } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import Animated, { useAnimatedStyle, type SharedValue } from 'react-native-reanimated';
import { computeTiltLayerTransform } from './math';
import { DEFAULT_TILT_SHEET_CONFIG, resolveTiltSheetConfig } from './presets';
import type { TiltSheetConfig, TiltSheetProviderProps } from './types';

export interface SheetPortalEntry {
  id: number;
  progress: SharedValue<number>;
  node: ReactNode;
}

export interface TiltSheetContextValue {
  config: TiltSheetConfig;
  allocateId: () => number;
  registerSheet: (entry: SheetPortalEntry) => void;
  updateSheetNode: (id: number, node: ReactNode) => void;
  unregisterSheet: (id: number) => void;
  getAboveProgressValues: (id: number) => SharedValue<number>[];
  isTopmost: (id: number) => boolean;
  triggerHaptic: (override?: () => void) => void;
}

const TiltSheetContext = createContext<TiltSheetContextValue | null>(null);

export function useTiltSheetContext(): TiltSheetContextValue {
  const ctx = useContext(TiltSheetContext);
  if (!ctx) {
    throw new Error('useTiltSheetContext must be used inside <TiltSheetProvider>.');
  }
  return ctx;
}

/**
 * Root wrapper providing the cooperative background scaling/tilting container
 * and hosting portal overlays for all mounted `<TiltSheet>` instances (including nested stacks).
 */
export function TiltSheetProvider({
  config: configOverride,
  onHapticThreshold,
  style,
  children,
}: TiltSheetProviderProps) {
  const config = useMemo(
    () => resolveTiltSheetConfig(DEFAULT_TILT_SHEET_CONFIG, configOverride),
    [configOverride]
  );

  const nextIdRef = useRef(1);
  const [entries, setEntries] = useState<SheetPortalEntry[]>([]);

  const allocateId = useCallback(() => nextIdRef.current++, []);

  const registerSheet = useCallback((entry: SheetPortalEntry) => {
    setEntries((prev) => {
      if (prev.some((item) => item.id === entry.id)) {
        return prev.map((item) => (item.id === entry.id ? entry : item));
      }
      return [...prev, entry];
    });
  }, []);

  const updateSheetNode = useCallback((id: number, node: ReactNode) => {
    setEntries((prev) => prev.map((item) => (item.id === id ? { ...item, node } : item)));
  }, []);

  const unregisterSheet = useCallback((id: number) => {
    setEntries((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const getAboveProgressValues = useCallback(
    (id: number): SharedValue<number>[] => {
      const idx = entries.findIndex((item) => item.id === id);
      if (idx < 0 || idx === entries.length - 1) return [];
      return entries.slice(idx + 1).map((item) => item.progress);
    },
    [entries]
  );

  const isTopmost = useCallback(
    (id: number): boolean => {
      if (entries.length === 0) return false;
      return entries[entries.length - 1].id === id;
    },
    [entries]
  );

  const triggerHaptic = useCallback(
    (override?: () => void) => {
      if (!config.enableHaptics) return;
      if (override) {
        override();
        return;
      }
      if (onHapticThreshold) {
        onHapticThreshold();
        return;
      }
      Vibration.vibrate(10);
    },
    [config.enableHaptics, onHapticThreshold]
  );

  const allProgressValues = useMemo(() => entries.map((e) => e.progress), [entries]);

  const rootAnimatedStyle = useAnimatedStyle(() => {
    let depthAbove = 0;
    for (let i = 0; i < allProgressValues.length; i++) {
      depthAbove += allProgressValues[i].value;
    }
    const t = computeTiltLayerTransform(depthAbove, config, true);
    const transforms: any[] = [];
    if (t.rotationXDegrees !== 0) {
      transforms.push({ perspective: config.perspective });
    }
    if (t.translateY !== 0) {
      transforms.push({ translateY: t.translateY });
    }
    if (t.rotationXDegrees !== 0) {
      transforms.push({ rotateX: `${t.rotationXDegrees}deg` });
    }
    transforms.push({ scale: t.scale });

    return {
      borderRadius: t.cornerRadius,
      overflow: t.cornerRadius > 0.1 ? 'hidden' : 'visible',
      transform: transforms,
      transformOrigin: ['50%', `${config.pivotYFraction * 100}%`, 0] as any,
    };
  }, [allProgressValues, config]);

  const contextValue = useMemo<TiltSheetContextValue>(
    () => ({
      config,
      allocateId,
      registerSheet,
      updateSheetNode,
      unregisterSheet,
      getAboveProgressValues,
      isTopmost,
      triggerHaptic,
    }),
    [
      config,
      allocateId,
      registerSheet,
      updateSheetNode,
      unregisterSheet,
      getAboveProgressValues,
      isTopmost,
      triggerHaptic,
    ]
  );

  return (
    <GestureHandlerRootView style={[styles.root, { backgroundColor: config.backdropColor }, style]}>
      <TiltSheetContext.Provider value={contextValue}>
        <Animated.View style={[styles.content, rootAnimatedStyle]}>{children}</Animated.View>

        <View style={StyleSheet.absoluteFill} pointerEvents="box-none">
          {entries.map((entry, idx) => (
            <View
              key={entry.id}
              style={[StyleSheet.absoluteFill, { zIndex: 100 + idx }]}
              pointerEvents="box-none"
            >
              {entry.node}
            </View>
          ))}
        </View>
      </TiltSheetContext.Provider>
    </GestureHandlerRootView>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
  },
  content: {
    flex: 1,
  },
});
