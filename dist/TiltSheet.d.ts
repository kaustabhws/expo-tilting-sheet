import type { TiltSheetProps } from './types';
/**
 * Draggable modal bottom sheet that automatically registers with `<TiltSheetProvider>`,
 * scales/tilts the underlying screen (or parent sheet) on the UI thread, and supports
 * arbitrary nested stacking.
 */
export declare function TiltSheet({ visible, onDismiss, config: configOverride, backgroundColor, scrimColor, showDragHandle, showCloseButton, isDraggable, dismissOnScrimPress, dismissOnBackPress, minHeightFraction, maxHeightFraction, sheetStyle, onProgressChange, onHapticThreshold, children, }: TiltSheetProps): null;
