import type { ReactNode } from 'react';
import type { StyleProp, ViewStyle } from 'react-native';
/**
 * Configuration driving the depth-scaling and 3D tilting bottom sheet effect.
 *
 * Every visual, timing, gesture, haptic, and sheet-sizing property can be customized
 * via `TiltSheetPresets.custom(...)` or by passing a partial config object.
 */
export interface TiltSheetConfig {
    /** Uniform scale of the underlying screen when a sheet is fully open (0.5..1.0]. */
    targetScale: number;
    /** Corner radius (dp/px) when no sheet is open. */
    restingCornerRadius: number;
    /** Corner radius (dp/px) when scaled back. */
    openCornerRadius: number;
    /** Optional 3D rotation around the X axis in degrees (positive tilts the top edge away). */
    tiltAngleDegrees: number;
    /** Perspective distance for 3D rotateX (lower = stronger perspective). */
    perspective: number;
    /** Vertical pivot fraction in [0, 1] (0 = top, 0.5 = center, 0.85 = bottom-anchored tilt). */
    pivotYFraction: number;
    /** Additional scale multiplier per nested sheet level stacked above a sheet. */
    nestedStackScaleStep: number;
    /** Optional downward vertical shift (dp) when open. */
    translateY: number;
    /** Background color revealed around the shrunk/rounded host screen. */
    backdropColor: string;
    /** Maximum dark scrim opacity over background content. */
    scrimMaxAlpha: number;
    /** Duration in ms for open and close transitions. */
    animationDurationMs: number;
    /** Optional start delay in ms before open and close transitions begin. */
    animationDelayMs: number;
    /** Downward slide offset in [-1, 0] at which haptic feedback triggers once. */
    hapticThreshold: number;
    /** Whether to trigger haptic feedback when dragging downward past `hapticThreshold`. */
    enableHaptics: boolean;
    /** Disables scale/tilt/corner transforms and uses scrim dim fallback only. */
    useFallbackOnly: boolean;
    /** Default top corner radius of the sliding sheet container itself. */
    sheetCornerRadius: number;
    /** Default minimum height as a fraction of viewport height (0.1..1.0). */
    minHeightFraction: number;
    /** Default maximum height as a fraction of viewport height (min..1.0). */
    maxHeightFraction: number;
}
export interface TiltLayerTransform {
    scale: number;
    cornerRadius: number;
    rotationXDegrees: number;
    translateY: number;
    scrimAlpha: number;
    progress: number;
}
export interface TiltSheetProviderProps {
    /** Visual preset or custom config. Defaults to `TiltSheetPresets.RecessedSheet`. */
    config?: Partial<TiltSheetConfig>;
    /** Optional custom haptic handler (e.g., `() => Haptics.impactAsync(...)`). Falls back to light Vibration. */
    onHapticThreshold?: () => void;
    /** Optional container style. */
    style?: StyleProp<ViewStyle>;
    children: ReactNode;
}
export interface TiltSheetProps {
    /** Whether the sheet is currently open. */
    visible: boolean;
    /** Called when user dismisses via drag, scrim tap, close button, or Android back button. */
    onDismiss: () => void;
    /** Override config for this sheet only. */
    config?: Partial<TiltSheetConfig>;
    /** Sheet surface background color. Default `'#18181E'`. */
    backgroundColor?: string;
    /** Scrim color behind the sheet. Default `'#000000'`. */
    scrimColor?: string;
    /** Show top pill grabber. Default `true`. */
    showDragHandle?: boolean;
    /** Show top-right circular close button. Default `true`. */
    showCloseButton?: boolean;
    /** Enable swipe-down dismissal. Default `true`. */
    isDraggable?: boolean;
    /** Allow tapping the scrim to dismiss. Default `true`. */
    dismissOnScrimPress?: boolean;
    /** Allow Android hardware back button to dismiss topmost sheet. Default `true`. */
    dismissOnBackPress?: boolean;
    /** Minimum sheet height fraction of screen height. */
    minHeightFraction?: number;
    /** Maximum sheet height fraction of screen height. */
    maxHeightFraction?: number;
    /** Additional style for the sheet card container. */
    sheetStyle?: StyleProp<ViewStyle>;
    /** Callback fired with current open progress `[0, 1]`. */
    onProgressChange?: (progress: number) => void;
    /** Optional haptic override for this sheet. */
    onHapticThreshold?: () => void;
    /** Sheet contents. */
    children: ReactNode;
}
export interface UseTiltSheetReturn {
    isOpen: boolean;
    open: () => void;
    close: () => void;
    toggle: () => void;
    setOpen: (open: boolean) => void;
}
