import React from 'react';
import { Button, StyleSheet, Text, View } from 'react-native';
import {
  TiltSheet,
  TiltSheetPresets,
  TiltSheetProvider,
  useTiltSheet,
} from 'expo-tilting-sheet';

/**
 * Minimal copy-paste App.tsx showing the complete setup in one file.
 *
 * Where things go:
 * 1. Wrap your entire app ONCE inside <TiltSheetProvider> in App.tsx.
 * 2. Put <TiltSheet> anywhere inside it — right next to the button or card that opens it.
 */
function HomeScreen() {
  const detailsSheet = useTiltSheet();

  return (
    <View style={styles.screen}>
      <Text style={styles.title}>My Home Screen</Text>
      <Button title="Open Details Sheet" onPress={detailsSheet.open} />

      <TiltSheet visible={detailsSheet.isOpen} onDismiss={detailsSheet.close}>
        <View style={styles.sheetContent}>
          <Text style={styles.sheetTitle}>Details Sheet</Text>
          <Text style={styles.sheetBody}>
            Swipe the top handle down, tap outside, tap X, or press Android Back to close.
          </Text>
          <Button title="Close" onPress={detailsSheet.close} />
        </View>
      </TiltSheet>
    </View>
  );
}

export default function App() {
  return (
    // Wrap your root app ONCE here (already includes GestureHandlerRootView).
    <TiltSheetProvider config={TiltSheetPresets.PerspectiveTilt}>
      <HomeScreen />
    </TiltSheetProvider>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: '#0C0C0F',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 16,
  },
  title: { color: '#FFFFFF', fontSize: 24, fontWeight: '700' },
  sheetContent: { padding: 24, gap: 12 },
  sheetTitle: { color: '#FFFFFF', fontSize: 22, fontWeight: '700' },
  sheetBody: { color: '#B0B0BC', fontSize: 14, lineHeight: 20 },
});
