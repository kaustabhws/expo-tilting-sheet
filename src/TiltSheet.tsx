import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  BackHandler,
  Pressable,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from 'react-native';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import Animated, {
  Easing,
  runOnJS,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withTiming,
  type SharedValue,
} from 'react-native-reanimated';
import { computeTiltLayerTransform, shouldTriggerHaptic } from './math';
import { resolveTiltSheetConfig } from './presets';
import { useTiltSheetContext } from './TiltSheetProvider';
import type { TiltSheetConfig, TiltSheetProps } from './types';

const SHEET_EASING = Easing.bezier(0.42, 0.0, 0.58, 1.0);

interface OverlayProps {
  sheetId: number;
  visible: boolean;
  progress: SharedValue<number>;
  config: TiltSheetConfig;
  backgroundColor: string;
  scrimColor: string;
  showDragHandle: boolean;
  showCloseButton: boolean;
  isDraggable: boolean;
  dismissOnScrimPress: boolean;
  dismissOnBackPress: boolean;
  minHeightFraction: number;
  maxHeightFraction: number;
  sheetStyle?: TiltSheetProps['sheetStyle'];
  onDismiss: () => void;
  onExitComplete: () => void;
  onProgressChange?: (progress: number) => void;
  onHapticThreshold?: () => void;
  children: React.ReactNode;
}

function TiltSheetOverlay({
  sheetId,
  visible,
  progress,
  config,
  backgroundColor,
  scrimColor,
  showDragHandle,
  showCloseButton,
  isDraggable,
  dismissOnScrimPress,
  dismissOnBackPress,
  minHeightFraction,
  maxHeightFraction,
  sheetStyle,
  onDismiss,
  onExitComplete,
  onProgressChange,
  onHapticThreshold,
  children,
}: OverlayProps) {
  const { height: windowHeight } = useWindowDimensions();
  const ctx = useTiltSheetContext();
  const sheetHeight = useSharedValue(Math.max(windowHeight * minHeightFraction, 320));
  const dragStartProgress = useSharedValue(1);
  const lastSlideOffset = useSharedValue(0);

  const aboveValues = ctx.getAboveProgressValues(sheetId);
  const topmost = ctx.isTopmost(sheetId);

  const emitHaptic = () => ctx.triggerHaptic(onHapticThreshold);
  const emitProgress = (p: number) => {
    if (onProgressChange) onProgressChange(p);
  };

  useEffect(() => {
    if (visible) {
      lastSlideOffset.value = 0;
      const openAnim = withTiming(
        1,
        { duration: config.animationDurationMs, easing: SHEET_EASING },
        (finished) => {
          if (finished && onProgressChange) {
            runOnJS(emitProgress)(1);
          }
        }
      );
      progress.value =
        config.animationDelayMs > 0 ? withDelay(config.animationDelayMs, openAnim) : openAnim;
    } else {
      const closeAnim = withTiming(
        0,
        { duration: config.animationDurationMs, easing: SHEET_EASING },
        (finished) => {
          if (finished) {
            if (onProgressChange) runOnJS(emitProgress)(0);
            runOnJS(onExitComplete)();
          }
        }
      );
      progress.value =
        config.animationDelayMs > 0 ? withDelay(config.animationDelayMs, closeAnim) : closeAnim;
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [visible, config.animationDurationMs, config.animationDelayMs]);

  useEffect(() => {
    if (!visible || !dismissOnBackPress || !topmost) return;
    const sub = BackHandler.addEventListener('hardwareBackPress', () => {
      onDismiss();
      return true;
    });
    return () => sub.remove();
  }, [visible, dismissOnBackPress, topmost, onDismiss]);

  const panGesture = useMemo(
    () =>
      Gesture.Pan()
        .enabled(isDraggable)
        .activeOffsetY([-8, 8])
        .failOffsetX([-20, 20])
        .onBegin(() => {
          dragStartProgress.value = progress.value;
          lastSlideOffset.value = progress.value - 1;
        })
        .onUpdate((event) => {
          const h = Math.max(sheetHeight.value, 1);
          const next = Math.min(1, Math.max(0, dragStartProgress.value - event.translationY / h));
          const slideOffset = next - 1;
          if (
            config.enableHaptics &&
            shouldTriggerHaptic(lastSlideOffset.value, slideOffset, config.hapticThreshold)
          ) {
            runOnJS(emitHaptic)();
          }
          lastSlideOffset.value = slideOffset;
          progress.value = next;
          if (onProgressChange) {
            runOnJS(emitProgress)(next);
          }
        })
        .onEnd((event) => {
          const shouldClose = progress.value < 0.5 || event.velocityY > 900;
          if (shouldClose) {
            runOnJS(onDismiss)();
          } else {
            lastSlideOffset.value = 0;
            progress.value = withTiming(1, {
              duration: Math.max(150, Math.round(config.animationDurationMs * 0.7)),
              easing: SHEET_EASING,
            });
          }
        }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [isDraggable, config.enableHaptics, config.hapticThreshold, config.animationDurationMs, onDismiss]
  );

  const scrimAnimatedStyle = useAnimatedStyle(() => ({
    opacity: config.scrimMaxAlpha * progress.value,
  }));

  const sheetAnimatedStyle = useAnimatedStyle(() => {
    let depthAbove = 0;
    for (let i = 0; i < aboveValues.length; i++) {
      depthAbove += aboveValues[i].value;
    }
    const nested = computeTiltLayerTransform(depthAbove, config, false);
    const hiddenY = Math.max(sheetHeight.value, windowHeight * 0.5);
    const slideY = (1 - progress.value) * hiddenY;

    const transforms: any[] = [{ translateY: slideY + nested.translateY }];
    if (nested.rotationXDegrees !== 0) {
      transforms.push({ perspective: config.perspective });
      transforms.push({ rotateX: `${nested.rotationXDegrees}deg` });
    }
    transforms.push({ scale: nested.scale });

    return {
      transform: transforms,
      transformOrigin: ['50%', `${config.pivotYFraction * 100}%`, 0] as any,
      borderTopLeftRadius: config.sheetCornerRadius,
      borderTopRightRadius: config.sheetCornerRadius,
      borderBottomLeftRadius: depthAbove > 0.01 ? nested.cornerRadius : 0,
      borderBottomRightRadius: depthAbove > 0.01 ? nested.cornerRadius : 0,
    };
  }, [aboveValues, config, windowHeight]);

  const nestedScrimStyle = useAnimatedStyle(() => {
    let depthAbove = 0;
    for (let i = 0; i < aboveValues.length; i++) {
      depthAbove += aboveValues[i].value;
    }
    const nested = computeTiltLayerTransform(depthAbove, config, false);
    return {
      opacity: Math.min(0.55, nested.scrimAlpha * 0.7),
    };
  }, [aboveValues, config]);

  const minHeight = windowHeight * minHeightFraction;
  const maxHeight = windowHeight * maxHeightFraction;

  return (
    <View style={StyleSheet.absoluteFill} pointerEvents="box-none">
      {/* Background scrim */}
      <Animated.View
        pointerEvents={visible && topmost ? 'auto' : 'none'}
        style={[StyleSheet.absoluteFill, { backgroundColor: scrimColor }, scrimAnimatedStyle]}
      >
        {dismissOnScrimPress && (
          <Pressable style={StyleSheet.absoluteFill} onPress={onDismiss} />
        )}
      </Animated.View>

      {/* Sheet container */}
      <Animated.View
        onLayout={(e) => {
          const h = e.nativeEvent.layout.height;
          if (h > 0) sheetHeight.value = h;
        }}
        style={[
          styles.sheet,
          { backgroundColor, minHeight, maxHeight },
          sheetAnimatedStyle,
          sheetStyle,
        ]}
      >
        {/* Top draggable handle header region */}
        <GestureDetector gesture={panGesture}>
          <View style={styles.handleRegion}>
            {showDragHandle ? <View style={styles.dragHandle} /> : <View style={styles.spacer} />}
            {showCloseButton && (
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Close sheet"
                onPress={onDismiss}
                style={({ pressed }) => [styles.closeBtn, pressed && { opacity: 0.7 }]}
              >
                <Text style={styles.closeText}>×</Text>
              </Pressable>
            )}
          </View>
        </GestureDetector>

        <View style={styles.body}>{children}</View>

        {/* Nested dimming scrim when another sheet opens on top of this sheet */}
        <Animated.View
          pointerEvents="none"
          style={[
            StyleSheet.absoluteFill,
            { backgroundColor: scrimColor, borderRadius: config.sheetCornerRadius },
            nestedScrimStyle,
          ]}
        />
      </Animated.View>
    </View>
  );
}

/**
 * Draggable modal bottom sheet that automatically registers with `<TiltSheetProvider>`,
 * scales/tilts the underlying screen (or parent sheet) on the UI thread, and supports
 * arbitrary nested stacking.
 */
export function TiltSheet({
  visible,
  onDismiss,
  config: configOverride,
  backgroundColor = '#18181E',
  scrimColor = '#000000',
  showDragHandle = true,
  showCloseButton = true,
  isDraggable = true,
  dismissOnScrimPress = true,
  dismissOnBackPress = true,
  minHeightFraction,
  maxHeightFraction,
  sheetStyle,
  onProgressChange,
  onHapticThreshold,
  children,
}: TiltSheetProps) {
  const ctx = useTiltSheetContext();
  const sheetIdRef = useRef<number | null>(null);
  if (sheetIdRef.current === null) {
    sheetIdRef.current = ctx.allocateId();
  }
  const sheetId = sheetIdRef.current;
  const progress = useSharedValue(0);
  const [mounted, setMounted] = useState(visible);

  const mergedConfig = useMemo(
    () => resolveTiltSheetConfig(ctx.config, configOverride),
    [ctx.config, configOverride]
  );

  useEffect(() => {
    if (visible) {
      setMounted(true);
    }
  }, [visible]);

  const handleExitComplete = () => {
    setMounted(false);
    ctx.unregisterSheet(sheetId);
  };

  const overlayNode = mounted ? (
    <TiltSheetOverlay
      sheetId={sheetId}
      visible={visible}
      progress={progress}
      config={mergedConfig}
      backgroundColor={backgroundColor}
      scrimColor={scrimColor}
      showDragHandle={showDragHandle}
      showCloseButton={showCloseButton}
      isDraggable={isDraggable}
      dismissOnScrimPress={dismissOnScrimPress}
      dismissOnBackPress={dismissOnBackPress}
      minHeightFraction={minHeightFraction ?? mergedConfig.minHeightFraction}
      maxHeightFraction={maxHeightFraction ?? mergedConfig.maxHeightFraction}
      sheetStyle={sheetStyle}
      onDismiss={onDismiss}
      onExitComplete={handleExitComplete}
      onProgressChange={onProgressChange}
      onHapticThreshold={onHapticThreshold}
    >
      {children}
    </TiltSheetOverlay>
  ) : null;

  useEffect(() => {
    if (mounted) {
      ctx.registerSheet({ id: sheetId, progress, node: overlayNode });
    } else {
      ctx.unregisterSheet(sheetId);
    }
    return () => {
      // Unregister only when unmounting while closed or removed from tree.
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mounted]);

  useEffect(() => {
    if (mounted && overlayNode) {
      ctx.updateSheetNode(sheetId, overlayNode);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [
    mounted,
    visible,
    children,
    mergedConfig,
    backgroundColor,
    scrimColor,
    showDragHandle,
    showCloseButton,
    isDraggable,
    dismissOnScrimPress,
    dismissOnBackPress,
    minHeightFraction,
    maxHeightFraction,
  ]);

  useEffect(() => {
    return () => {
      ctx.unregisterSheet(sheetId);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return null;
}

const styles = StyleSheet.create({
  sheet: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    overflow: 'hidden',
  },
  handleRegion: {
    minHeight: 38,
    width: '100%',
    alignItems: 'center',
    justifyContent: 'center',
    paddingTop: 10,
    paddingBottom: 6,
  },
  dragHandle: {
    width: 40,
    height: 4,
    borderRadius: 2,
    backgroundColor: 'rgba(255,255,255,0.38)',
  },
  spacer: {
    height: 8,
  },
  closeBtn: {
    position: 'absolute',
    right: 16,
    top: 10,
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: 'rgba(255,255,255,0.16)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  closeText: {
    color: '#FFFFFF',
    fontSize: 20,
    lineHeight: 22,
    fontWeight: '400',
    marginTop: -1,
  },
  body: {
    flexShrink: 1,
    width: '100%',
  },
});
