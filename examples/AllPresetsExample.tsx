import React, { useState } from 'react';
import { Button, ScrollView, StyleSheet, Text, View } from 'react-native';
import {
  TiltSheet,
  TiltSheetPresets,
  TiltSheetProvider,
  useTiltSheet,
  type TiltSheetConfig,
} from 'expo-tilting-sheet';

/**
 * Copy-paste example showing ALL 6 presets + tweaking a preset:
 * 1. RecessedSheet    — crisp flat shrink + 32dp rounded corners (no 3D tilt)
 * 2. PerspectiveTilt  — 3D backward tilt anchored near the bottom
 * 3. SubtleCard       — gentle lift for lightweight filters / pickers
 * 4. DeepStack        — strong depth recession for dramatic flows
 * 5. DimFallback      — no scale/tilt, dim scrim only (reduced-motion friendly)
 * 6. Custom           — override any parameter, including animationDelayMs
 */
const CUSTOM_CONFIG: TiltSheetConfig = TiltSheetPresets.custom({
  targetScale: 0.86,
  restingCornerRadius: 0,
  openCornerRadius: 38,
  tiltAngleDegrees: 10,
  perspective: 1000,
  pivotYFraction: 0.88,
  translateY: 18,
  backdropColor: '#0A0A0D',
  scrimMaxAlpha: 0.45,
  animationDurationMs: 420,
  animationDelayMs: 60,
  hapticThreshold: -0.45,
  enableHaptics: true,
  sheetCornerRadius: 30,
  minHeightFraction: 0.45,
  maxHeightFraction: 0.85,
});

// You can also start from an existing preset and override just 1–2 fields:
const DELAYED_PERSPECTIVE: TiltSheetConfig = TiltSheetPresets.custom(
  { animationDelayMs: 100, tiltAngleDegrees: 8 },
  TiltSheetPresets.PerspectiveTilt
);

export default function AllPresetsExample() {
  const [activeConfig, setActiveConfig] = useState<TiltSheetConfig>(TiltSheetPresets.RecessedSheet);
  const sheet = useTiltSheet();

  const openWith = (cfg: TiltSheetConfig) => {
    setActiveConfig(cfg);
    sheet.open();
  };

  return (
    <TiltSheetProvider config={activeConfig}>
      <ScrollView contentContainerStyle={styles.container}>
        <Text style={styles.heading}>Tap any preset to preview</Text>
        <Button title="1. RecessedSheet" onPress={() => openWith(TiltSheetPresets.RecessedSheet)} />
        <Button title="2. PerspectiveTilt" onPress={() => openWith(TiltSheetPresets.PerspectiveTilt)} />
        <Button title="3. SubtleCard" onPress={() => openWith(TiltSheetPresets.SubtleCard)} />
        <Button title="4. DeepStack" onPress={() => openWith(TiltSheetPresets.DeepStack)} />
        <Button title="5. DimFallback" onPress={() => openWith(TiltSheetPresets.DimFallback)} />
        <Button title="6. Custom (with 60ms delay)" onPress={() => openWith(CUSTOM_CONFIG)} />
        <Button
          title="Bonus: PerspectiveTilt + 100ms delay"
          onPress={() => openWith(DELAYED_PERSPECTIVE)}
        />
      </ScrollView>

      <TiltSheet visible={sheet.isOpen} onDismiss={sheet.close}>
        <View style={styles.sheetPad}>
          <Text style={styles.sheetText}>Drag down the handle or tap outside to dismiss.</Text>
        </View>
      </TiltSheet>
    </TiltSheetProvider>
  );
}

const styles = StyleSheet.create({
  container: { flexGrow: 1, backgroundColor: '#0C0C0F', padding: 24, gap: 12, justifyContent: 'center' },
  heading: { color: '#FFFFFF', fontSize: 18, fontWeight: '700', marginBottom: 8 },
  sheetPad: { padding: 24 },
  sheetText: { color: '#FFFFFF', fontSize: 15 },
});
