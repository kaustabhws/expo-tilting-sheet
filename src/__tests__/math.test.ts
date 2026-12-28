import assert from 'node:assert/strict';
import test from 'node:test';
import {
  computeTiltLayerTransform,
  scaleToCornerRadius,
  shouldTriggerHaptic,
  slideOffsetToScale,
} from '../math.ts';
import { resolveTiltSheetConfig, TiltSheetPresets } from '../presets.ts';

test('slideOffset maps to expected scale range', () => {
  assert.ok(Math.abs(slideOffsetToScale(-1.0, 0.92) - 1.0) < 1e-4);
  assert.ok(Math.abs(slideOffsetToScale(-0.5, 0.92) - 0.96) < 1e-4);
  assert.ok(Math.abs(slideOffsetToScale(0.0, 0.92) - 0.92) < 1e-4);
  assert.ok(Math.abs(slideOffsetToScale(0.5, 0.92) - 0.92) < 1e-4);
  assert.ok(Math.abs(slideOffsetToScale(-1.4, 0.92) - 1.0) < 1e-4);
});

test('scale maps linearly to corner radius', () => {
  assert.ok(Math.abs(scaleToCornerRadius(1.0, 0.92, 0, 32) - 0) < 1e-3);
  assert.ok(Math.abs(scaleToCornerRadius(0.96, 0.92, 0, 32) - 16) < 1e-3);
  assert.ok(Math.abs(scaleToCornerRadius(0.92, 0.92, 0, 32) - 32) < 1e-3);
});

test('haptic triggers only when crossing downward past threshold', () => {
  assert.equal(shouldTriggerHaptic(-0.45, -0.52, -0.5), true);
  assert.equal(shouldTriggerHaptic(-0.50, -0.51, -0.5), true);
  assert.equal(shouldTriggerHaptic(-0.52, -0.60, -0.5), false);
  assert.equal(shouldTriggerHaptic(-0.60, -0.40, -0.5), false);
});

test('nested stacking compounds scale, tilt, and scrim', () => {
  const cfg = TiltSheetPresets.PerspectiveTilt;
  const rest = computeTiltLayerTransform(0, cfg, true);
  assert.equal(rest.scale, 1);
  assert.equal(rest.rotationXDegrees, 0);

  const single = computeTiltLayerTransform(1, cfg, true);
  assert.equal(single.scale, cfg.targetScale);
  assert.equal(single.cornerRadius, cfg.openCornerRadius);
  assert.equal(single.rotationXDegrees, cfg.tiltAngleDegrees);

  const stacked = computeTiltLayerTransform(2, cfg, true);
  assert.ok(stacked.scale < single.scale);
  assert.ok(stacked.rotationXDegrees > single.rotationXDegrees);
  assert.ok(stacked.scrimAlpha > single.scrimAlpha);
});

test('fallback mode disables scale and tilt', () => {
  const t = computeTiltLayerTransform(1, TiltSheetPresets.DimFallback, true);
  assert.equal(t.scale, 1);
  assert.equal(t.rotationXDegrees, 0);
  assert.equal(t.cornerRadius, 0);
  assert.ok(t.scrimAlpha > 0);
});

test('custom preset builder overrides all fields and clamps safely', () => {
  const custom = TiltSheetPresets.custom({
    targetScale: 0.85,
    openCornerRadius: 40,
    tiltAngleDegrees: 11,
    animationDurationMs: 450,
    animationDelayMs: 80,
    translateY: 24,
    scrimMaxAlpha: 0.55,
    hapticThreshold: -0.4,
    enableHaptics: false,
    minHeightFraction: 0.35,
    maxHeightFraction: 0.9,
  });

  assert.equal(custom.targetScale, 0.85);
  assert.equal(custom.openCornerRadius, 40);
  assert.equal(custom.tiltAngleDegrees, 11);
  assert.equal(custom.animationDurationMs, 450);
  assert.equal(custom.animationDelayMs, 80);
  assert.equal(custom.translateY, 24);
  assert.equal(custom.scrimMaxAlpha, 0.55);
  assert.equal(custom.hapticThreshold, -0.4);
  assert.equal(custom.enableHaptics, false);
  assert.equal(custom.minHeightFraction, 0.35);
  assert.equal(custom.maxHeightFraction, 0.9);

  // All 6 curated presets are defined and well-formed
  assert.equal(TiltSheetPresets.RecessedSheet.tiltAngleDegrees, 0);
  assert.ok(TiltSheetPresets.PerspectiveTilt.tiltAngleDegrees > 0);
  assert.ok(TiltSheetPresets.SubtleCard.targetScale > TiltSheetPresets.DeepStack.targetScale);
  assert.equal(TiltSheetPresets.Custom.animationDelayMs, 0);

  // Out-of-range values clamp cleanly
  const clamped = resolveTiltSheetConfig(TiltSheetPresets.Custom, {
    animationDelayMs: -50,
    targetScale: 0.1,
    scrimMaxAlpha: 2,
  });
  assert.equal(clamped.animationDelayMs, 0);
  assert.equal(clamped.targetScale, 0.5);
  assert.equal(clamped.scrimMaxAlpha, 1);
});
