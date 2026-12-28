import type { TiltLayerTransform, TiltSheetConfig } from './types';

function clamp(value: number, min: number, max: number): number {
  'worklet';
  if (Number.isNaN(value)) return min;
  if (value < min) return min;
  if (value > max) return max;
  return value;
}

/**
 * Converts a BottomSheet slideOffset in [-1, 0] (-1 hidden, 0 expanded) to progress in [0, 1].
 */
export function slideOffsetToProgress(slideOffset: number): number {
  'worklet';
  return clamp(1 + slideOffset, 0, 1);
}

/**
 * Maps normalized open progress [0, 1] to background scale [1, targetScale].
 */
export function progressToScale(progress: number, targetScale = 0.92): number {
  'worklet';
  const p = clamp(progress, 0, 1);
  return 1 - p * (1 - targetScale);
}

export function slideOffsetToScale(slideOffset: number, targetScale = 0.92): number {
  'worklet';
  return progressToScale(slideOffsetToProgress(slideOffset), targetScale);
}

/**
 * Inverse of `progressToScale`.
 */
export function scaleToProgress(scale: number, targetScale = 0.92): number {
  'worklet';
  const span = 1 - targetScale;
  if (Math.abs(span) < 1e-6) return 0;
  return clamp(1 - (clamp(scale, targetScale, 1) - targetScale) / span, 0, 1);
}

/**
 * Maps current scale linearly between restingCornerRadius and openCornerRadius.
 */
export function scaleToCornerRadius(
  scale: number,
  targetScale = 0.92,
  restingCornerRadius = 0,
  openCornerRadius = 32
): number {
  'worklet';
  const p = scaleToProgress(scale, targetScale);
  return restingCornerRadius + p * (openCornerRadius - restingCornerRadius);
}

/**
 * Returns true only when crossing `threshold` (default -0.5) downward.
 */
export function shouldTriggerHaptic(
  previousSlideOffset: number,
  currentSlideOffset: number,
  threshold = -0.5
): boolean {
  'worklet';
  return previousSlideOffset >= threshold && currentSlideOffset < threshold;
}

/**
 * Worklet-safe transform calculation for both the root screen and nested sheets.
 */
export function computeTiltLayerTransform(
  depthAbove: number,
  config: TiltSheetConfig,
  isRootScreen = true
): TiltLayerTransform {
  'worklet';
  const clamped = depthAbove < 0 ? 0 : depthAbove;
  const primary = clamped > 1 ? 1 : clamped;
  const extraLevels = clamped > 1 ? clamped - 1 : 0;

  if (config.useFallbackOnly) {
    return {
      scale: 1,
      cornerRadius: isRootScreen ? 0 : config.sheetCornerRadius,
      rotationXDegrees: 0,
      translateY: 0,
      scrimAlpha: primary * config.scrimMaxAlpha,
      progress: primary,
    };
  }

  const baseScale = progressToScale(primary, config.targetScale);
  let stackedScale = baseScale;
  if (extraLevels > 0) {
    const mult = clamp(1 - extraLevels * (1 - config.nestedStackScaleStep), 0.76, 1);
    stackedScale = clamp(baseScale * mult, 0.68, 1);
  }

  const restingRadius = isRootScreen ? config.restingCornerRadius : config.sheetCornerRadius;
  const openRadius = isRootScreen
    ? config.openCornerRadius
    : Math.max(config.sheetCornerRadius, config.openCornerRadius);
  const cornerRadius = restingRadius + primary * (openRadius - restingRadius);

  const tiltFactor = primary + extraLevels * 0.35;
  const rotationXDegrees = (tiltFactor > 1.5 ? 1.5 : tiltFactor) * config.tiltAngleDegrees;
  const translateY = primary * config.translateY + extraLevels * config.translateY * 0.5;
  const scrimAlpha = clamp(primary * config.scrimMaxAlpha + extraLevels * 0.12, 0, 0.78);

  return {
    scale: stackedScale,
    cornerRadius,
    rotationXDegrees,
    translateY,
    scrimAlpha,
    progress: primary,
  };
}
