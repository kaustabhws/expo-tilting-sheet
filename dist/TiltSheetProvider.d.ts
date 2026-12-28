import { type ReactNode } from 'react';
import { type SharedValue } from 'react-native-reanimated';
import type { TiltSheetConfig, TiltSheetProviderProps } from './types';
export interface SheetPortalEntry {
    id: number;
    progress: SharedValue<number>;
    node: ReactNode;
}
export interface TiltSheetContextValue {
    config: TiltSheetConfig;
    allocateId: () => number;
    registerSheet: (entry: SheetPortalEntry) => void;
    updateSheetNode: (id: number, node: ReactNode) => void;
    unregisterSheet: (id: number) => void;
    getAboveProgressValues: (id: number) => SharedValue<number>[];
    isTopmost: (id: number) => boolean;
    triggerHaptic: (override?: () => void) => void;
}
export declare function useTiltSheetContext(): TiltSheetContextValue;
/**
 * Root wrapper providing the cooperative background scaling/tilting container
 * and hosting portal overlays for all mounted `<TiltSheet>` instances (including nested stacks).
 */
export declare function TiltSheetProvider({ config: configOverride, onHapticThreshold, style, children, }: TiltSheetProviderProps): import("react/jsx-runtime").JSX.Element;
