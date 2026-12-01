import { useEffect, useState } from 'react';
import { useAuth } from '@clerk/nextjs';

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000/api";

export interface CalculationHistory {
    id: string; // MongoDB _id or local generated ID
    calculatorType: string;
    timestamp: number | string; // Date string or timestamp
    inputs: Record<string, any>;
    result: any;
    solveFor?: string;
}

const STORAGE_KEY = 'calculator_history';
const MAX_HISTORY_ITEMS = 50;

/**
 * Hook to manage calculation history with dual persistence (API + localStorage)
 */
export function useCalculationHistory(calculatorType: string) {
    const { isLoaded, isSignedIn, getToken } = useAuth();
    const [history, setHistory] = useState<CalculationHistory[]>([]);
    const [isLoading, setIsLoading] = useState(true);

    // Initial load
    useEffect(() => {
        if (!isLoaded) return;

        const loadHistory = async () => {
            setIsLoading(true);
            try {
                if (isSignedIn) {
                    const token = await getToken();
                    const response = await fetch(`${API_BASE_URL}/saved-calculations/${calculatorType}`, {
                        headers: {
                            'Authorization': `Bearer ${token}`
                        }
                    });

                    if (response.ok) {
                        const data = await response.json();
                        if (data.success) {
                            // Map MongoDB _id to id interface
                            const apiHistory = data.history.map((item: any) => ({
                                ...item,
                                id: item._id,
                                timestamp: item.timestamp
                            }));
                            setHistory(apiHistory);
                        }
                    } else {
                        console.error('Failed to load history from API');
                        // Fallback to local? Maybe not if we want clear separation
                    }
                } else {
                    // Load from localStorage
                    const stored = localStorage.getItem(STORAGE_KEY);
                    if (stored) {
                        const allHistory: CalculationHistory[] = JSON.parse(stored);
                        const filtered = allHistory.filter(item => item.calculatorType === calculatorType);
                        setHistory(filtered);
                    }
                }
            } catch (error) {
                console.error('Error loading history:', error);
            } finally {
                setIsLoading(false);
            }
        };

        loadHistory();
    }, [isLoaded, isSignedIn, calculatorType]);

    /**
     * Save a new calculation
     */
    const saveCalculation = async (inputs: Record<string, any>, result: any, solveFor?: string) => {
        if (!isLoaded) return null;

        const timestamp = new Date().toISOString();

        // Optimistic update for UI
        const tempId = `temp-${Date.now()}`;
        const newItem: CalculationHistory = {
            id: tempId,
            calculatorType,
            timestamp,
            inputs,
            result,
            solveFor,
        };

        setHistory(prev => [newItem, ...prev].slice(0, MAX_HISTORY_ITEMS));

        try {
            if (isSignedIn) {
                const token = await getToken();
                const response = await fetch(`${API_BASE_URL}/saved-calculations`, {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                        'Authorization': `Bearer ${token}`
                    },
                    body: JSON.stringify({
                        calculatorId: calculatorType,
                        inputs,
                        result,
                        solveFor
                    })
                });

                if (response.ok) {
                    const data = await response.json();
                    if (data.success) {
                        // Replace temp item with real one
                        setHistory(prev => prev.map(item =>
                            item.id === tempId ? { ...item, id: data.calculation._id } : item
                        ));
                        return data.calculation._id;
                    }
                }
            } else {
                // Local Storage Logic
                const stored = localStorage.getItem(STORAGE_KEY);
                const allHistory: CalculationHistory[] = stored ? JSON.parse(stored) : [];

                // Use a proper local ID
                const localItem = { ...newItem, id: `${Date.now()}-${Math.random().toString(36).substr(2, 9)}` };

                const updated = [localItem, ...allHistory].slice(0, MAX_HISTORY_ITEMS);
                localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));

                // Update state with correct ID
                setHistory(prev => prev.map(item =>
                    item.id === tempId ? localItem : item
                ));

                return localItem.id;
            }
        } catch (error) {
            console.error('Failed to save calculation:', error);
            // Revert on error? Or just leave the optimistic one? 
            // For now, we leave it but it might not persist on reload if API failed
            return null;
        }
    };

    /**
     * Delete a calculation
     */
    const deleteCalculation = async (id: string) => {
        // Optimistic update
        setHistory(prev => prev.filter(item => item.id !== id));

        try {
            if (isSignedIn) {
                // We only try API delete if it looks like a Mongo ID (24 hex chars)
                // Temp IDs start with 'temp-' or have dashes from local logic
                if (!id.includes('-') && id.length === 24) {
                    const token = await getToken();
                    await fetch(`${API_BASE_URL}/saved-calculations/${id}`, {
                        method: 'DELETE',
                        headers: {
                            'Authorization': `Bearer ${token}`
                        }
                    });
                }
            } else {
                const stored = localStorage.getItem(STORAGE_KEY);
                if (stored) {
                    const allHistory: CalculationHistory[] = JSON.parse(stored);
                    const updated = allHistory.filter(item => item.id !== id);
                    localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
                }
            }
        } catch (error) {
            console.error('Failed to delete calculation:', error);
        }
    };

    /**
     * Clear all history
     */
    const clearHistory = async () => {
        setHistory([]);

        try {
            if (isSignedIn) {
                const token = await getToken();
                await fetch(`${API_BASE_URL}/saved-calculations/all/${calculatorType}`, {
                    method: 'DELETE',
                    headers: {
                        'Authorization': `Bearer ${token}`
                    }
                });
            } else {
                const stored = localStorage.getItem(STORAGE_KEY);
                if (stored) {
                    const allHistory: CalculationHistory[] = JSON.parse(stored);
                    const updated = allHistory.filter(item => item.calculatorType !== calculatorType);
                    localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
                }
            }
        } catch (error) {
            console.error('Failed to clear history:', error);
        }
    };

    return {
        history,
        isLoading,
        saveCalculation,
        loadCalculation: (id: string) => history.find(h => h.id === id) || null,
        deleteCalculation,
        clearHistory,
    };
}
