import type { TiltLayerTransform, TiltSheetConfig } from './types';
/**
 * Converts a BottomSheet slideOffset in [-1, 0] (-1 hidden, 0 expanded) to progress in [0, 1].
 */
export declare function slideOffsetToProgress(slideOffset: number): number;
/**
 * Maps normalized open progress [0, 1] to background scale [1, targetScale].
 */
export declare function progressToScale(progress: number, targetScale?: number): number;
export declare function slideOffsetToScale(slideOffset: number, targetScale?: number): number;
/**
 * Inverse of `progressToScale`.
 */
export declare function scaleToProgress(scale: number, targetScale?: number): number;
/**
 * Maps current scale linearly between restingCornerRadius and openCornerRadius.
 */
export declare function scaleToCornerRadius(scale: number, targetScale?: number, restingCornerRadius?: number, openCornerRadius?: number): number;
/**
 * Returns true only when crossing `threshold` (default -0.5) downward.
 */
export declare function shouldTriggerHaptic(previousSlideOffset: number, currentSlideOffset: number, threshold?: number): boolean;
/**
 * Worklet-safe transform calculation for both the root screen and nested sheets.
 */
export declare function computeTiltLayerTransform(depthAbove: number, config: TiltSheetConfig, isRootScreen?: boolean): TiltLayerTransform;
