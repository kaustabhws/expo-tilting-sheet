import React from 'react';
import { Button, ScrollView, StyleSheet, Text, View } from 'react-native';
import {
  TiltSheet,
  TiltSheetPresets,
  TiltSheetProvider,
  useTiltSheet,
} from 'expo-tilting-sheet';

/**
 * Shows:
 * 1. Nested sheets (opening Sheet 2 from inside Sheet 1 recedes BOTH Sheet 1 and the main screen!)
 * 2. Scrollable content inside a sheet
 * 3. Overriding the preset for a SINGLE sheet without changing the rest of the app
 * 4. Optional custom haptics callback (plug in expo-haptics here!)
 */
function OffersFlow() {
  const offersSheet = useTiltSheet();
  const termsSheet = useTiltSheet();

  return (
    <View style={styles.screen}>
      <Button title="View Offers" onPress={offersSheet.open} />

      {/* Level 1 Sheet (inherits PerspectiveTilt from TiltSheetProvider) */}
      <TiltSheet visible={offersSheet.isOpen} onDismiss={offersSheet.close}>
        <ScrollView contentContainerStyle={styles.pad}>
          <Text style={styles.title}>Available Offers</Text>
          <Text style={styles.body}>Flat 20% off with code SAVE20</Text>
          <Button title="View T&C (opens nested sheet)" onPress={termsSheet.open} />
        </ScrollView>

        {/* Level 2 Sheet (nested right inside Level 1 with its own preset override) */}
        <TiltSheet
          visible={termsSheet.isOpen}
          onDismiss={termsSheet.close}
          config={TiltSheetPresets.SubtleCard}
          backgroundColor="#202028"
          minHeightFraction={0.4}
          maxHeightFraction={0.65}
        >
          <View style={styles.pad}>
            <Text style={styles.title}>Terms & Conditions</Text>
            <Text style={styles.body}>Minimum order applies. Cannot be combined with other codes.</Text>
            <Button title="Got it" onPress={termsSheet.close} />
          </View>
        </TiltSheet>
      </TiltSheet>
    </View>
  );
}

export default function NestedSheetsExample() {
  return (
    <TiltSheetProvider
      config={TiltSheetPresets.PerspectiveTilt}
      // Optional: install expo-haptics and replace with:
      // onHapticThreshold={() => Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light)}
    >
      <OffersFlow />
    </TiltSheetProvider>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: '#0C0C0F', alignItems: 'center', justifyContent: 'center' },
  pad: { padding: 24, gap: 12 },
  title: { color: '#FFFFFF', fontSize: 22, fontWeight: '700' },
  body: { color: '#B0B0BC', fontSize: 14, lineHeight: 20 },
});
