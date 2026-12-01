/**
 * Utility functions for solving financial formulas
 * Includes iterative methods for equations that can't be solved algebraically
 */

/**
 * Newton's method for finding roots of equations
 * Used when we can't solve for a variable algebraically
 */
export function newtonMethod(
    f: (x: number) => number,
    fPrime: (x: number) => number,
    initialGuess: number,
    tolerance = 0.0001,
    maxIterations = 100
): number | null {
    let x = initialGuess;

    for (let i = 0; i < maxIterations; i++) {
        const fx = f(x);
        const fpx = fPrime(x);

        if (Math.abs(fx) < tolerance) {
            return x;
        }

        if (Math.abs(fpx) < 1e-10) {
            // Derivative too small, method won't converge
            return null;
        }

        x = x - fx / fpx;

        // Prevent unreasonable values
        if (!isFinite(x) || x < -1e10 || x > 1e10) {
            return null;
        }
    }

    return null; // Did not converge
}

/**
 * Binary search for finding a value
 * More robust than Newton's method but slower
 */
export function binarySearch(
    f: (x: number) => number,
    target: number,
    min: number,
    max: number,
    tolerance = 0.0001,
    maxIterations = 100
): number | null {
    let low = min;
    let high = max;

    for (let i = 0; i < maxIterations; i++) {
        const mid = (low + high) / 2;
        const result = f(mid);
        const diff = result - target;

        if (Math.abs(diff) < tolerance) {
            return mid;
        }

        if (diff > 0) {
            high = mid;
        } else {
            low = mid;
        }

        if (high - low < tolerance) {
            return mid;
        }
    }

    return null; // Did not converge
}

/**
 * Numerical derivative approximation
 * Used when we don't have an analytical derivative
 */
export function numericalDerivative(
    f: (x: number) => number,
    x: number,
    h = 0.0001
): number {
    return (f(x + h) - f(x - h)) / (2 * h);
}

/**
 * Validate that a number is finite and within reasonable bounds
 */
export function isValidNumber(value: number, min = -Infinity, max = Infinity): boolean {
    return isFinite(value) && value >= min && value <= max;
}

/**
 * Format currency for display
 */
export function formatCurrency(value: number): string {
    return new Intl.NumberFormat('en-US', {
        style: 'currency',
        currency: 'USD',
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
    }).format(value);
}

/**
 * Format percentage for display
 */
export function formatPercent(value: number, decimals = 2): string {
    return `${value.toFixed(decimals)}%`;
}

/**
 * Format number with commas
 */
export function formatNumber(value: number, decimals = 2): string {
    return new Intl.NumberFormat('en-US', {
        minimumFractionDigits: decimals,
        maximumFractionDigits: decimals,
    }).format(value);
}

/**
 * Parse percentage input (handles both "7.5" and "7.5%" formats)
 */
export function parsePercent(value: string): number {
    const cleaned = value.replace('%', '').trim();
    return parseFloat(cleaned);
}

/**
 * Parse currency input (handles "$1,234.56" format)
 */
export function parseCurrency(value: string): number {
    const cleaned = value.replace(/[$,]/g, '').trim();
    return parseFloat(cleaned);
}
