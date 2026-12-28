import type { TiltSheetConfig } from './types';

export const DEFAULT_TILT_SHEET_CONFIG: TiltSheetConfig = {
  targetScale: 0.92,
  restingCornerRadius: 0,
  openCornerRadius: 32,
  tiltAngleDegrees: 0,
  perspective: 1100,
  pivotYFraction: 0.5,
  nestedStackScaleStep: 0.95,
  translateY: 0,
  backdropColor: '#2C2C2E',
  scrimMaxAlpha: 0.34,
  animationDurationMs: 350,
  animationDelayMs: 0,
  hapticThreshold: -0.5,
  enableHaptics: true,
  useFallbackOnly: false,
  sheetCornerRadius: 28,
  minHeightFraction: 0.45,
  maxHeightFraction: 0.85,
};

/**
 * Curated, brand-neutral presets plus the `custom(...)` builder for full control over every property.
 */
export const TiltSheetPresets = {
  /** Crisp uniform recession: 0.92 scale, 32dp rounded corners, 350ms, #2C2C2E backdrop. */
  RecessedSheet: {
    ...DEFAULT_TILT_SHEET_CONFIG,
  } satisfies TiltSheetConfig,

  /** 3D backward tilt anchored near the bottom with subtle downward framing shift. */
  PerspectiveTilt: {
    ...DEFAULT_TILT_SHEET_CONFIG,
    targetScale: 0.90,
    openCornerRadius: 32,
    tiltAngleDegrees: 6.5,
    perspective: 1050,
    pivotYFraction: 0.85,
    translateY: 16,
    backdropColor: '#141416',
    scrimMaxAlpha: 0.42,
    animationDurationMs: 360,
  } satisfies TiltSheetConfig,

  /** Gentle card lift suited for lightweight filters, sorting menus, and quick pickers. */
  SubtleCard: {
    ...DEFAULT_TILT_SHEET_CONFIG,
    targetScale: 0.95,
    openCornerRadius: 24,
    tiltAngleDegrees: 2.5,
    pivotYFraction: 0.75,
    translateY: 8,
    backdropColor: '#1C1C1E',
    scrimMaxAlpha: 0.28,
    animationDurationMs: 300,
  } satisfies TiltSheetConfig,

  /** Pronounced stacked-card recession for full-height and multi-level detail flows. */
  DeepStack: {
    ...DEFAULT_TILT_SHEET_CONFIG,
    targetScale: 0.88,
    openCornerRadius: 36,
    tiltAngleDegrees: 9.0,
    perspective: 950,
    pivotYFraction: 0.90,
    translateY: 22,
    backdropColor: '#0E0E10',
    scrimMaxAlpha: 0.50,
    animationDurationMs: 400,
  } satisfies TiltSheetConfig,

  /** Accessibility / reduced-motion fallback using scrim dim only. */
  DimFallback: {
    ...DEFAULT_TILT_SHEET_CONFIG,
    targetScale: 1.0,
    openCornerRadius: 0,
    tiltAngleDegrees: 0,
    useFallbackOnly: true,
    scrimMaxAlpha: 0.65,
  } satisfies TiltSheetConfig,

  /** Baseline configuration for the `Custom` preset. Use `TiltSheetPresets.custom(...)` to override fields. */
  Custom: {
    ...DEFAULT_TILT_SHEET_CONFIG,
  } satisfies TiltSheetConfig,

  /**
   * Builds a custom `TiltSheetConfig` starting from `base` (defaults to `TiltSheetPresets.Custom`).
   */
  custom(
    overrides: Partial<TiltSheetConfig> = {},
    base: TiltSheetConfig = DEFAULT_TILT_SHEET_CONFIG
  ): TiltSheetConfig {
    return resolveTiltSheetConfig(base, overrides);
  },
} as const;

export function resolveTiltSheetConfig(
  base: TiltSheetConfig,
  override?: Partial<TiltSheetConfig>
): TiltSheetConfig {
  const merged = override ? { ...base, ...override } : { ...base };
  const targetScale = Math.min(1, Math.max(0.5, merged.targetScale));
  const minHeightFraction = Math.min(1, Math.max(0.1, merged.minHeightFraction));
  const maxHeightFraction = Math.min(1, Math.max(minHeightFraction, merged.maxHeightFraction));
  return {
    ...merged,
    targetScale,
    restingCornerRadius: Math.max(0, merged.restingCornerRadius),
    openCornerRadius: Math.max(0, merged.openCornerRadius),
    perspective: Math.max(100, merged.perspective),
    pivotYFraction: Math.min(1, Math.max(0, merged.pivotYFraction)),
    nestedStackScaleStep: Math.min(1, Math.max(0.5, merged.nestedStackScaleStep)),
    scrimMaxAlpha: Math.min(1, Math.max(0, merged.scrimMaxAlpha)),
    animationDurationMs: Math.max(0, merged.animationDurationMs),
    animationDelayMs: Math.max(0, merged.animationDelayMs),
    hapticThreshold: Math.min(0, Math.max(-1, merged.hapticThreshold)),
    sheetCornerRadius: Math.max(0, merged.sheetCornerRadius),
    minHeightFraction,
    maxHeightFraction,
  };
}
