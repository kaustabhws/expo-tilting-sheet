import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { createContext, useCallback, useContext, useMemo, useRef, useState, } from 'react';
import { StyleSheet, Vibration, View } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import Animated, { useAnimatedStyle } from 'react-native-reanimated';
import { computeTiltLayerTransform } from './math';
import { DEFAULT_TILT_SHEET_CONFIG, resolveTiltSheetConfig } from './presets';
const TiltSheetContext = createContext(null);
export function useTiltSheetContext() {
    const ctx = useContext(TiltSheetContext);
    if (!ctx) {
        throw new Error('useTiltSheetContext must be used inside <TiltSheetProvider>.');
    }
    return ctx;
}
/**
 * Root wrapper providing the cooperative background scaling/tilting container
 * and hosting portal overlays for all mounted `<TiltSheet>` instances (including nested stacks).
 */
export function TiltSheetProvider({ config: configOverride, onHapticThreshold, style, children, }) {
    const config = useMemo(() => resolveTiltSheetConfig(DEFAULT_TILT_SHEET_CONFIG, configOverride), [configOverride]);
    const nextIdRef = useRef(1);
    const [entries, setEntries] = useState([]);
    const allocateId = useCallback(() => nextIdRef.current++, []);
    const registerSheet = useCallback((entry) => {
        setEntries((prev) => {
            if (prev.some((item) => item.id === entry.id)) {
                return prev.map((item) => (item.id === entry.id ? entry : item));
            }
            return [...prev, entry];
        });
    }, []);
    const updateSheetNode = useCallback((id, node) => {
        setEntries((prev) => prev.map((item) => (item.id === id ? { ...item, node } : item)));
    }, []);
    const unregisterSheet = useCallback((id) => {
        setEntries((prev) => prev.filter((item) => item.id !== id));
    }, []);
    const getAboveProgressValues = useCallback((id) => {
        const idx = entries.findIndex((item) => item.id === id);
        if (idx < 0 || idx === entries.length - 1)
            return [];
        return entries.slice(idx + 1).map((item) => item.progress);
    }, [entries]);
    const isTopmost = useCallback((id) => {
        if (entries.length === 0)
            return false;
        return entries[entries.length - 1].id === id;
    }, [entries]);
    const triggerHaptic = useCallback((override) => {
        if (!config.enableHaptics)
            return;
        if (override) {
            override();
            return;
        }
        if (onHapticThreshold) {
            onHapticThreshold();
            return;
        }
        Vibration.vibrate(10);
    }, [config.enableHaptics, onHapticThreshold]);
    const allProgressValues = useMemo(() => entries.map((e) => e.progress), [entries]);
    const rootAnimatedStyle = useAnimatedStyle(() => {
        let depthAbove = 0;
        for (let i = 0; i < allProgressValues.length; i++) {
            depthAbove += allProgressValues[i].value;
        }
        const t = computeTiltLayerTransform(depthAbove, config, true);
        const transforms = [];
        if (t.rotationXDegrees !== 0) {
            transforms.push({ perspective: config.perspective });
        }
        if (t.translateY !== 0) {
            transforms.push({ translateY: t.translateY });
        }
        if (t.rotationXDegrees !== 0) {
            transforms.push({ rotateX: `${t.rotationXDegrees}deg` });
        }
        transforms.push({ scale: t.scale });
        return {
            borderRadius: t.cornerRadius,
            overflow: t.cornerRadius > 0.1 ? 'hidden' : 'visible',
            transform: transforms,
            transformOrigin: ['50%', `${config.pivotYFraction * 100}%`, 0],
        };
    }, [allProgressValues, config]);
    const contextValue = useMemo(() => ({
        config,
        allocateId,
        registerSheet,
        updateSheetNode,
        unregisterSheet,
        getAboveProgressValues,
        isTopmost,
        triggerHaptic,
    }), [
        config,
        allocateId,
        registerSheet,
        updateSheetNode,
        unregisterSheet,
        getAboveProgressValues,
        isTopmost,
        triggerHaptic,
    ]);
    return (_jsx(GestureHandlerRootView, { style: [styles.root, { backgroundColor: config.backdropColor }, style], children: _jsxs(TiltSheetContext.Provider, { value: contextValue, children: [_jsx(Animated.View, { style: [styles.content, rootAnimatedStyle], children: children }), _jsx(View, { style: StyleSheet.absoluteFill, pointerEvents: "box-none", children: entries.map((entry, idx) => (_jsx(View, { style: [StyleSheet.absoluteFill, { zIndex: 100 + idx }], pointerEvents: "box-none", children: entry.node }, entry.id))) })] }) }));
}
const styles = StyleSheet.create({
    root: {
        flex: 1,
    },
    content: {
        flex: 1,
    },
});
