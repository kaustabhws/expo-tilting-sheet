import { useCallback, useState } from 'react';
/**
 * Convenience hook for imperative open/close state management.
 */
export function useTiltSheet(initialOpen = false) {
    const [isOpen, setIsOpen] = useState(initialOpen);
    const open = useCallback(() => setIsOpen(true), []);
    const close = useCallback(() => setIsOpen(false), []);
    const toggle = useCallback(() => setIsOpen((v) => !v), []);
    return { isOpen, open, close, toggle, setOpen: setIsOpen };
}
