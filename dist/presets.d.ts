import type { TiltSheetConfig } from './types';
export declare const DEFAULT_TILT_SHEET_CONFIG: TiltSheetConfig;
/**
 * Curated, brand-neutral presets plus the `custom(...)` builder for full control over every property.
 */
export declare const TiltSheetPresets: {
    /** Crisp uniform recession: 0.92 scale, 32dp rounded corners, 350ms, #2C2C2E backdrop. */
    readonly RecessedSheet: {
        targetScale: number;
        restingCornerRadius: number;
        openCornerRadius: number;
        tiltAngleDegrees: number;
        perspective: number;
        pivotYFraction: number;
        nestedStackScaleStep: number;
        translateY: number;
        backdropColor: string;
        scrimMaxAlpha: number;
        animationDurationMs: number;
        animationDelayMs: number;
        hapticThreshold: number;
        enableHaptics: boolean;
        useFallbackOnly: boolean;
        sheetCornerRadius: number;
        minHeightFraction: number;
        maxHeightFraction: number;
    };
    /** 3D backward tilt anchored near the bottom with subtle downward framing shift. */
    readonly PerspectiveTilt: {
        targetScale: number;
        openCornerRadius: number;
        tiltAngleDegrees: number;
        perspective: number;
        pivotYFraction: number;
        translateY: number;
        backdropColor: string;
        scrimMaxAlpha: number;
        animationDurationMs: number;
        restingCornerRadius: number;
        nestedStackScaleStep: number;
        animationDelayMs: number;
        hapticThreshold: number;
        enableHaptics: boolean;
        useFallbackOnly: boolean;
        sheetCornerRadius: number;
        minHeightFraction: number;
        maxHeightFraction: number;
    };
    /** Gentle card lift suited for lightweight filters, sorting menus, and quick pickers. */
    readonly SubtleCard: {
        targetScale: number;
        openCornerRadius: number;
        tiltAngleDegrees: number;
        pivotYFraction: number;
        translateY: number;
        backdropColor: string;
        scrimMaxAlpha: number;
        animationDurationMs: number;
        restingCornerRadius: number;
        perspective: number;
        nestedStackScaleStep: number;
        animationDelayMs: number;
        hapticThreshold: number;
        enableHaptics: boolean;
        useFallbackOnly: boolean;
        sheetCornerRadius: number;
        minHeightFraction: number;
        maxHeightFraction: number;
    };
    /** Pronounced stacked-card recession for full-height and multi-level detail flows. */
    readonly DeepStack: {
        targetScale: number;
        openCornerRadius: number;
        tiltAngleDegrees: number;
        perspective: number;
        pivotYFraction: number;
        translateY: number;
        backdropColor: string;
        scrimMaxAlpha: number;
        animationDurationMs: number;
        restingCornerRadius: number;
        nestedStackScaleStep: number;
        animationDelayMs: number;
        hapticThreshold: number;
        enableHaptics: boolean;
        useFallbackOnly: boolean;
        sheetCornerRadius: number;
        minHeightFraction: number;
        maxHeightFraction: number;
    };
    /** Accessibility / reduced-motion fallback using scrim dim only. */
    readonly DimFallback: {
        targetScale: number;
        openCornerRadius: number;
        tiltAngleDegrees: number;
        useFallbackOnly: true;
        scrimMaxAlpha: number;
        restingCornerRadius: number;
        perspective: number;
        pivotYFraction: number;
        nestedStackScaleStep: number;
        translateY: number;
        backdropColor: string;
        animationDurationMs: number;
        animationDelayMs: number;
        hapticThreshold: number;
        enableHaptics: boolean;
        sheetCornerRadius: number;
        minHeightFraction: number;
        maxHeightFraction: number;
    };
    /** Baseline configuration for the `Custom` preset. Use `TiltSheetPresets.custom(...)` to override fields. */
    readonly Custom: {
        targetScale: number;
        restingCornerRadius: number;
        openCornerRadius: number;
        tiltAngleDegrees: number;
        perspective: number;
        pivotYFraction: number;
        nestedStackScaleStep: number;
        translateY: number;
        backdropColor: string;
        scrimMaxAlpha: number;
        animationDurationMs: number;
        animationDelayMs: number;
        hapticThreshold: number;
        enableHaptics: boolean;
        useFallbackOnly: boolean;
        sheetCornerRadius: number;
        minHeightFraction: number;
        maxHeightFraction: number;
    };
    /**
     * Builds a custom `TiltSheetConfig` starting from `base` (defaults to `TiltSheetPresets.Custom`).
     */
    readonly custom: (overrides?: Partial<TiltSheetConfig>, base?: TiltSheetConfig) => TiltSheetConfig;
};
export declare function resolveTiltSheetConfig(base: TiltSheetConfig, override?: Partial<TiltSheetConfig>): TiltSheetConfig;
