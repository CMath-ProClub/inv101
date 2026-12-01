"use client";

import { useState } from "react";
import { X, Keyboard } from "lucide-react";
import { Button } from "./button";
import { cn } from "../../lib/utils";
import type { KeyboardShortcut } from "../../hooks/use-keyboard-shortcuts";

interface KeyboardShortcutsHelpProps {
    shortcuts: KeyboardShortcut[];
    className?: string;
    open?: boolean;
    onOpenChange?: (open: boolean) => void;
}

export function KeyboardShortcutsHelp({ shortcuts, className, open, onOpenChange }: KeyboardShortcutsHelpProps) {
    const [internalOpen, setInternalOpen] = useState(false);
    const isOpen = open !== undefined ? open : internalOpen;
    const setIsOpen = onOpenChange || setInternalOpen;

    const formatShortcut = (shortcut: KeyboardShortcut) => {
        const keys: string[] = [];
        if (shortcut.ctrl) keys.push("Ctrl");
        if (shortcut.alt) keys.push("Alt");
        if (shortcut.shift) keys.push("Shift");
        keys.push(shortcut.key.toUpperCase());
        return keys.join(" + ");
    };

    return (
        <>
            <Button
                type="button"
                onClick={() => setIsOpen(true)}
                className={cn("gap-2 bg-transparent text-text-secondary hover:bg-surface-muted hover:text-text-primary shadow-none px-3 py-2", className)}
                title="Show keyboard shortcuts (Shift + ?)"
            >
                <Keyboard className="h-4 w-4" />
                <span className="hidden sm:inline">Shortcuts</span>
            </Button>

            {isOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
                    <div className="w-full max-w-md rounded-2xl border border-outline/30 bg-surface-card p-6 shadow-xl">
                        <div className="mb-4 flex items-center justify-between">
                            <h3 className="text-lg font-semibold text-text-primary">Keyboard Shortcuts</h3>
                            <button
                                onClick={() => setIsOpen(false)}
                                className="rounded-lg p-1 text-text-muted hover:bg-surface-muted hover:text-text-primary"
                                aria-label="Close"
                            >
                                <X className="h-5 w-5" />
                            </button>
                        </div>

                        <div className="space-y-2">
                            {shortcuts.map((shortcut, index) => (
                                <div
                                    key={index}
                                    className="flex items-center justify-between rounded-lg border border-outline/20 bg-surface-muted/50 p-3"
                                >
                                    <span className="text-sm text-text-secondary">{shortcut.description}</span>
                                    <kbd className="rounded border border-outline/30 bg-surface-primary px-2 py-1 text-xs font-mono text-text-primary">
                                        {formatShortcut(shortcut)}
                                    </kbd>
                                </div>
                            ))}
                        </div>

                        <div className="mt-4 rounded-lg border border-accent-primary/20 bg-accent-primary/5 p-3">
                            <p className="text-xs text-text-secondary">
                                💡 <strong>Tip:</strong> Press <kbd className="rounded border border-outline/30 bg-surface-primary px-1 text-xs font-mono">Shift + ?</kbd> anytime to show this help.
                            </p>
                        </div>
                    </div>
                </div>
            )}
        </>
    );
}
