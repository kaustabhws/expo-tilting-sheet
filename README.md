# `expo-tilting-sheet`

A beginner-friendly, MIT-licensed Expo & React Native package that recedes and tilts your screen backwards on the UI thread whenever a modal bottom sheet opens — complete with dynamic rounded corners, swipe-to-dismiss gestures, haptic detent feedback, configurable animation delay, and automatic **nested sheet stacking**.

Works in **Expo Go**, **Development Builds**, and **standalone Android / iOS production builds** (zero custom native modules required).

> **Ready-to-copy example files** are included right inside [`./examples/`](./examples/) (and inside `node_modules/expo-tilting-sheet/examples/` after install):
> - [`BasicApp.tsx`](./examples/BasicApp.tsx) — Complete minimal app in one file
> - [`AllPresetsExample.tsx`](./examples/AllPresetsExample.tsx) — Every preset (`RecessedSheet`, `PerspectiveTilt`, `SubtleCard`, `DeepStack`, `DimFallback`, `Custom`) side by side
> - [`NestedSheetsExample.tsx`](./examples/NestedSheetsExample.tsx) — Sheet inside a sheet, `ScrollView`, per-sheet override, and `expo-haptics`

---

## Where Everything Goes (2-Minute Mental Model)

You only touch **2 places** in your Expo app:

```text
YourExpoApp/
├── package.json            ← 1. Dependencies installed via npm / npx expo install
├── babel.config.js         ←    Uses babel-preset-expo (default in Expo)
├── App.tsx                 ← 2. Wrap your app ONCE in <TiltSheetProvider>
└── src/
    └── screens/
        └── HomeScreen.tsx  ←    Put <TiltSheet> right next to any button/card
```

- **Wrap `<TiltSheetProvider>` only ONCE** at your root (`App.tsx`, or `app/_layout.tsx` if you use Expo Router). It already includes `<GestureHandlerRootView>` for you!
- **Do NOT wrap every screen** in its own `<TiltSheetProvider>`.
- **Put `<TiltSheet>` anywhere inside `<TiltSheetProvider>`** (even deep inside a card or list). It automatically portals above your transformed screen so nothing ever gets clipped.

---

## Step 1: Install the Package

### 1. Install `expo-tilting-sheet`

Once published to npm:

```bash
npm install expo-tilting-sheet
```

Or install from the local `.tgz` file before publishing:

```bash
npm install /path/to/expo-tilting-sheet-1.0.0.tgz
```

### 2. Install the required Expo peer packages

Run this so versions automatically match your Expo SDK:

```bash
npx expo install react-native-reanimated react-native-gesture-handler
```

*(Optional — for crisp native haptic ticks instead of basic vibration)*:

```bash
npx expo install expo-haptics
```

> **Expo SDK 54+ / Reanimated 4 note:** Keep `"newArchEnabled": true` in `app.json` and run `npx expo install react-native-worklets` if Expo prompts for it.

---

## Step 2: Copy-Paste Minimal App (`App.tsx`)

Replace `App.tsx` in a brand-new Expo project to see it working immediately:

```tsx
import React from 'react';
import { Button, StyleSheet, Text, View } from 'react-native';
import {
  TiltSheet,
  TiltSheetPresets,
  TiltSheetProvider,
  useTiltSheet,
} from 'expo-tilting-sheet';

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
            Swipe down the top handle, tap outside, tap X, or press Android Back.
          </Text>
          <Button title="Close" onPress={detailsSheet.close} />
        </View>
      </TiltSheet>
    </View>
  );
}

export default function App() {
  return (
    // Wrap your ENTIRE app ONCE here:
    <TiltSheetProvider config={TiltSheetPresets.PerspectiveTilt}>
      <HomeScreen />
    </TiltSheetProvider>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: '#0C0C0F', alignItems: 'center', justifyContent: 'center', gap: 16 },
  title: { color: '#FFFFFF', fontSize: 24, fontWeight: '700' },
  sheetContent: { padding: 24, gap: 12 },
  sheetTitle: { color: '#FFFFFF', fontSize: 22, fontWeight: '700' },
  sheetBody: { color: '#B0B0BC', fontSize: 14, lineHeight: 20 },
});
```

*(Using **Expo Router**? Put `<TiltSheetProvider config={TiltSheetPresets.PerspectiveTilt}><Slot /></TiltSheetProvider>` inside `app/_layout.tsx` instead of `App.tsx`.)*

---

## Step 3: Pick or Customize a Preset (All 6 Examples)

Pass any preset into `<TiltSheetProvider config={...}>` (for the whole app) **or** into an individual `<TiltSheet config={...}>` (to override just one sheet).

### 1. `RecessedSheet` — Crisp flat shrink, no 3D tilt
Best for clean modern drawers where you want rounded corners and scale without perspective tilt (`0.92` scale, `32` radius, `0°` tilt, `350ms`).

```tsx
<TiltSheetProvider config={TiltSheetPresets.RecessedSheet}>
  <HomeScreen />
</TiltSheetProvider>
```

### 2. `PerspectiveTilt` — 3D backward tilt
Best for venue details, offers, and hero modals where the screen visibly tilts backward (`0.90` scale, `32` radius, `6.5°` tilt, `16` shift, `360ms`).

```tsx
<TiltSheetProvider config={TiltSheetPresets.PerspectiveTilt}>
  <HomeScreen />
</TiltSheetProvider>
```

### 3. `SubtleCard` — Gentle lift
Best for lightweight filters, sort menus, and quick option pickers (`0.95` scale, `24` radius, `2.5°` tilt, `8` shift, `300ms`).

```tsx
<TiltSheetProvider config={TiltSheetPresets.SubtleCard}>
  <HomeScreen />
</TiltSheetProvider>
```

### 4. `DeepStack` — Dramatic depth recession
Best for full-height stacked flows and multi-step booking sheets (`0.88` scale, `36` radius, `9.0°` tilt, `22` shift, `400ms`).

```tsx
<TiltSheetProvider config={TiltSheetPresets.DeepStack}>
  <HomeScreen />
</TiltSheetProvider>
```

### 5. `DimFallback` — No movement (Accessibility / reduced motion)
Best when you want to disable scaling/tilting and show a dim scrim only.

```tsx
<TiltSheetProvider config={TiltSheetPresets.DimFallback}>
  <HomeScreen />
</TiltSheetProvider>
```

### 6. `Custom` — Control everything (scale, radius, tilt, delay, haptics, height)
Use `TiltSheetPresets.custom(...)` to customize any value:

```tsx
const customConfig = TiltSheetPresets.custom({
  targetScale: 0.86,          // Shrink background to 86%
  restingCornerRadius: 0,     // Corner radius when resting
  openCornerRadius: 38,       // Corner radius when recessed
  tiltAngleDegrees: 10,       // 3D backward rotateX tilt
  perspective: 1000,          // Lower = stronger perspective
  pivotYFraction: 0.88,       // 0 = top, 0.5 = center, 1 = bottom
  translateY: 18,             // Vertical framing shift
  backdropColor: '#0A0A0D',   // Color revealed behind recessed screen
  scrimMaxAlpha: 0.45,        // Dark scrim opacity
  animationDurationMs: 420,   // Open/close duration
  animationDelayMs: 60,       // Start delay before animation begins
  nestedStackScaleStep: 0.94, // Extra shrink per stacked sheet
  hapticThreshold: -0.45,     // Drag offset [-1, 0] for haptic tick
  enableHaptics: true,
  sheetCornerRadius: 30,      // Sliding sheet top corner radius
  minHeightFraction: 0.45,
  maxHeightFraction: 0.85,
});

<TiltSheetProvider config={customConfig}>
  <HomeScreen />
</TiltSheetProvider>
```

**Shortcut — tweak an existing preset without retyping every field:**

```tsx
const delayedTilt = TiltSheetPresets.custom(
  { animationDelayMs: 100, tiltAngleDegrees: 8 },
  TiltSheetPresets.PerspectiveTilt
);
```

---

## Common Patterns

### Switching Presets Live (e.g., Settings Screen)
Store the active preset in `useState` and pass it to `<TiltSheetProvider>`:

```tsx
const [preset, setPreset] = useState(TiltSheetPresets.RecessedSheet);

<TiltSheetProvider config={preset}>
  <Button title="Switch to Deep Stack" onPress={() => setPreset(TiltSheetPresets.DeepStack)} />
</TiltSheetProvider>
```

### Nested Sheets (Opening Sheet 2 from Inside Sheet 1)
Mount the second `<TiltSheet>` inside the first. Both the first sheet and the main screen recede together:

```tsx
<TiltSheet visible={offersSheet.isOpen} onDismiss={offersSheet.close}>
  <Button title="View T&C" onPress={termsSheet.open} />

  <TiltSheet
    visible={termsSheet.isOpen}
    onDismiss={termsSheet.close}
    config={TiltSheetPresets.SubtleCard}
  >
    <Text style={{ color: '#fff', padding: 24 }}>Terms & Conditions</Text>
  </TiltSheet>
</TiltSheet>
```

### Using `expo-haptics` for Crisp Feedback

```tsx
import * as Haptics from 'expo-haptics';

<TiltSheetProvider
  config={TiltSheetPresets.PerspectiveTilt}
  onHapticThreshold={() => Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light)}
>
  <HomeScreen />
</TiltSheetProvider>
```

---

## Full `TiltSheetConfig` Reference

| Option | Type | Default | Range / Notes |
|---|---|---|---|
| `targetScale` | `number` | `0.92` | `0.5..1.0` |
| `restingCornerRadius` | `number` | `0` | `>= 0` |
| `openCornerRadius` | `number` | `32` | `>= 0` |
| `tiltAngleDegrees` | `number` | `0` | Positive tilts top edge away |
| `perspective` | `number` | `1100` | `>= 100` |
| `pivotYFraction` | `number` | `0.5` | `0..1` |
| `nestedStackScaleStep` | `number` | `0.95` | `0.5..1.0` |
| `translateY` | `number` | `0` | Vertical shift (dp) |
| `backdropColor` | `string` | `'#2C2C2E'` | Color behind recessed screen |
| `scrimMaxAlpha` | `number` | `0.34` | `0..1` |
| `animationDurationMs` | `number` | `350` | `>= 0` |
| `animationDelayMs` | `number` | `0` | `>= 0` |
| `hapticThreshold` | `number` | `-0.5` | `-1..0` |
| `enableHaptics` | `boolean` | `true` | Fires once crossing downward |
| `useFallbackOnly` | `boolean` | `false` | Dim-only reduced-motion mode |
| `sheetCornerRadius` | `number` | `28` | `>= 0` |
| `minHeightFraction` | `number` | `0.45` | `0.1..1.0` |
| `maxHeightFraction` | `number` | `0.85` | `minHeightFraction..1.0` |

---

## Beginner Checklist & Troubleshooting

- **`useTiltSheetContext must be used inside <TiltSheetProvider>`** → Move `<TiltSheetProvider>` to wrap your entire app root (`App.tsx` or `app/_layout.tsx`).
- **Swipe-down doesn't move inside a `ScrollView`?** → Drag downward on the top handle bar area so scrolling inside the `ScrollView` stays smooth and unobstructed.
- **No 3D tilt visible on Android?** → Make sure `perspective` is set (e.g., `1050` in `PerspectiveTilt`) and you're on React Native `0.73+` (Expo SDK `50+`).
- **Light-mode app shows dark corners behind the screen?** → Set `backdropColor: '#E5E5EA'` (or your theme's recessed color) via `TiltSheetPresets.custom({ backdropColor: '#E5E5EA' })`.
- **Publishing to npm:** Update `repository`, `homepage`, `bugs`, and `author` in `package.json`, then run `npm login && npm publish`. `prepublishOnly` automatically runs typecheck, build, and tests.

---

## License

[MIT License](./LICENSE) — free for personal and commercial use.
