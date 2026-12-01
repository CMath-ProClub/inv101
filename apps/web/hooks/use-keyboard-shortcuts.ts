import { useEffect } from 'react';

export type KeyboardShortcut = {
    key: string;
    ctrl?: boolean;
    shift?: boolean;
    alt?: boolean;
    action: () => void;
    description: string;
};

/**
 * Hook to register keyboard shortcuts for calculator forms
 * @param shortcuts Array of keyboard shortcut configurations
 * @param enabled Whether shortcuts are currently enabled (default: true)
 */
export function useKeyboardShortcuts(
    shortcuts: KeyboardShortcut[],
    enabled: boolean = true
) {
    useEffect(() => {
        if (!enabled) return;

        const handleKeyDown = (event: KeyboardEvent) => {
            for (const shortcut of shortcuts) {
                const ctrlMatch = shortcut.ctrl ? event.ctrlKey || event.metaKey : !event.ctrlKey && !event.metaKey;
                const shiftMatch = shortcut.shift ? event.shiftKey : !event.shiftKey;
                const altMatch = shortcut.alt ? event.altKey : !event.altKey;
                const keyMatch = event.key.toLowerCase() === shortcut.key.toLowerCase();

                if (ctrlMatch && shiftMatch && altMatch && keyMatch) {
                    event.preventDefault();
                    shortcut.action();
                    break;
                }
            }
        };

        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, [shortcuts, enabled]);
}

/**
 * Common keyboard shortcuts for calculator forms
 */
export const commonCalculatorShortcuts = {
    submit: (onSubmit: () => void): KeyboardShortcut => ({
        key: 'Enter',
        ctrl: true,
        description: 'Calculate result',
        action: onSubmit,
    }),
    reset: (onReset: () => void): KeyboardShortcut => ({
        key: 'r',
        ctrl: true,
        description: 'Reset form',
        action: onReset,
    }),
    save: (onSave: () => void): KeyboardShortcut => ({
        key: 's',
        ctrl: true,
        description: 'Save calculation',
        action: onSave,
    }),
    help: (onHelp: () => void): KeyboardShortcut => ({
        key: '?',
        shift: true,
        description: 'Show keyboard shortcuts',
        action: onHelp,
    }),
};
