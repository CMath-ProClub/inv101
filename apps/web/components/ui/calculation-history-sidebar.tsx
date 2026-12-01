"use client";

import { useState } from "react";
import { History, Trash2, X, Clock } from "lucide-react";
import { Button } from "./button";
import { cn } from "../../lib/utils";
import type { CalculationHistory } from "../../hooks/use-calculation-history";

interface CalculationHistorySidebarProps {
    history: CalculationHistory[];
    onLoad: (calculation: CalculationHistory) => void;
    onDelete: (id: string) => void;
    onClear: () => void;
    className?: string;
}

export function CalculationHistorySidebar({
    history,
    onLoad,
    onDelete,
    onClear,
    className,
}: CalculationHistorySidebarProps) {
    const [isOpen, setIsOpen] = useState(false);

    const formatDate = (timestamp: number | string) => {
        const date = new Date(timestamp);
        const now = new Date();
        const diffMs = now.getTime() - date.getTime();
        const diffMins = Math.floor(diffMs / 60000);
        const diffHours = Math.floor(diffMs / 3600000);
        const diffDays = Math.floor(diffMs / 86400000);

        if (diffMins < 1) return "Just now";
        if (diffMins < 60) return `${diffMins}m ago`;
        if (diffHours < 24) return `${diffHours}h ago`;
        if (diffDays < 7) return `${diffDays}d ago`;
        return date.toLocaleDateString();
    };

    const formatInputs = (inputs: Record<string, any>, solveFor?: string) => {
        const entries = Object.entries(inputs).filter(([key]) => key !== solveFor);
        if (entries.length === 0) return "No inputs";
        return entries
            .slice(0, 2)
            .map(([key, value]) => `${key}: ${typeof value === 'number' ? value.toLocaleString() : value}`)
            .join(", ");
    };

    return (
        <>
            <Button
                type="button"
                onClick={() => setIsOpen(true)}
                className={cn("gap-2 bg-transparent text-text-secondary hover:bg-surface-muted hover:text-text-primary shadow-none px-3 py-2", className)}
                title="Show calculation history"
            >
                <History className="h-4 w-4" />
                <span className="hidden sm:inline">History</span>
                {history.length > 0 && (
                    <span className="rounded-full bg-accent-primary px-2 py-0.5 text-xs font-semibold text-white">
                        {history.length}
                    </span>
                )}
            </Button>

            {isOpen && (
                <>
                    <div
                        className="fixed inset-0 z-40 bg-black/50"
                        onClick={() => setIsOpen(false)}
                    />
                    <div className="fixed right-0 top-0 z-50 h-full w-full max-w-md border-l border-outline/30 bg-surface-card shadow-xl">
                        <div className="flex h-full flex-col">
                            {/* Header */}
                            <div className="flex items-center justify-between border-b border-outline/30 p-4">
                                <div className="flex items-center gap-2">
                                    <History className="h-5 w-5 text-accent-primary" />
                                    <h3 className="text-lg font-semibold text-text-primary">Calculation History</h3>
                                </div>
                                <button
                                    onClick={() => setIsOpen(false)}
                                    className="rounded-lg p-1 text-text-muted hover:bg-surface-muted hover:text-text-primary"
                                    aria-label="Close"
                                >
                                    <X className="h-5 w-5" />
                                </button>
                            </div>

                            {/* History List */}
                            <div className="flex-1 overflow-y-auto p-4">
                                {history.length === 0 ? (
                                    <div className="flex flex-col items-center justify-center py-12 text-center">
                                        <Clock className="mb-3 h-12 w-12 text-text-muted opacity-50" />
                                        <p className="text-sm text-text-muted">No calculations yet</p>
                                        <p className="mt-1 text-xs text-text-muted">
                                            Your calculation history will appear here
                                        </p>
                                    </div>
                                ) : (
                                    <div className="space-y-2">
                                        {history.map((item) => (
                                            <div
                                                key={item.id}
                                                className="group rounded-lg border border-outline/20 bg-surface-muted/50 p-3 transition-colors hover:border-accent-primary/30 hover:bg-accent-primary/5"
                                            >
                                                <div className="mb-2 flex items-start justify-between">
                                                    <div className="flex-1">
                                                        <p className="text-xs text-text-muted">{formatDate(item.timestamp)}</p>
                                                        {item.solveFor && (
                                                            <p className="mt-1 text-xs font-semibold text-accent-primary">
                                                                Solved for: {item.solveFor}
                                                            </p>
                                                        )}
                                                    </div>
                                                    <button
                                                        onClick={() => onDelete(item.id)}
                                                        className="rounded p-1 text-text-muted opacity-0 transition-opacity hover:bg-rose-400/10 hover:text-rose-400 group-hover:opacity-100"
                                                        aria-label="Delete"
                                                    >
                                                        <Trash2 className="h-4 w-4" />
                                                    </button>
                                                </div>

                                                <p className="mb-2 text-xs text-text-secondary line-clamp-2">
                                                    {formatInputs(item.inputs, item.solveFor)}
                                                </p>

                                                <Button
                                                    type="button"
                                                    onClick={() => {
                                                        onLoad(item);
                                                        setIsOpen(false);
                                                    }}
                                                    className="w-full text-xs bg-transparent border border-outline/30 text-text-primary hover:bg-accent-primary/10 shadow-none px-3 py-2"
                                                >
                                                    Load Calculation
                                                </Button>
                                            </div>
                                        ))}
                                    </div>
                                )}
                            </div>

                            {/* Footer */}
                            {history.length > 0 && (
                                <div className="border-t border-outline/30 p-4">
                                    <Button
                                        type="button"
                                        onClick={() => {
                                            if (confirm("Clear all calculation history? This cannot be undone.")) {
                                                onClear();
                                            }
                                        }}
                                        className="w-full gap-2 text-rose-400 hover:bg-rose-400/10 bg-transparent border border-rose-400/30 shadow-none px-3 py-2"
                                    >
                                        <Trash2 className="h-4 w-4" />
                                        Clear All History
                                    </Button>
                                </div>
                            )}
                        </div>
                    </div>
                </>
            )}
        </>
    );
}
