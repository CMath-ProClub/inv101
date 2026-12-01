export type VolatilityVariable = 'volatility' | 'standardDeviation' | 'meanReturn';

export interface VolatilityInputs {
    volatility?: number; // Annualized volatility as percentage
    standardDeviation?: number;
    meanReturn?: number;
    returns?: number[]; // Array of returns for calculation
}

export interface VolatilityResult {
    value: number;
    standardDeviation?: number;
    annualizedVolatility?: number;
    explanation: string;
}

function calculateStdDev(returns: number[]): number {
    if (returns.length === 0) return 0;
    const mean = returns.reduce((sum, r) => sum + r, 0) / returns.length;
    const squaredDiffs = returns.map(r => Math.pow(r - mean, 2));
    const variance = squaredDiffs.reduce((sum, d) => sum + d, 0) / returns.length;
    return Math.sqrt(variance);
}

function solveVolatility(inputs: VolatilityInputs): number {
    const { standardDeviation, returns } = inputs;

    if (standardDeviation !== undefined) {
        // Annualize the standard deviation (assuming daily returns)
        return standardDeviation * Math.sqrt(252) * 100;
    }

    if (returns && returns.length > 0) {
        const stdDev = calculateStdDev(returns);
        return stdDev * Math.sqrt(252) * 100;
    }

    return 0;
}

function solveStandardDeviation(inputs: VolatilityInputs): number {
    const { volatility, returns } = inputs;

    if (volatility !== undefined) {
        // De-annualize the volatility
        return (volatility / 100) / Math.sqrt(252);
    }

    if (returns && returns.length > 0) {
        return calculateStdDev(returns);
    }

    return 0;
}

export function solveVolatilityCalculator(
    solveFor: VolatilityVariable,
    inputs: VolatilityInputs
): VolatilityResult | null {
    let value: number;

    switch (solveFor) {
        case 'volatility':
            value = solveVolatility(inputs);
            break;
        case 'standardDeviation':
            value = solveStandardDeviation(inputs);
            break;
        case 'meanReturn':
            if (inputs.returns && inputs.returns.length > 0) {
                value = inputs.returns.reduce((sum, r) => sum + r, 0) / inputs.returns.length;
            } else {
                return null;
            }
            break;
    }

    if (!isFinite(value)) return null;

    const allInputs = { ...inputs, [solveFor]: value };
    const stdDev = allInputs.standardDeviation || solveStandardDeviation(allInputs);
    const annualVol = allInputs.volatility || solveVolatility(allInputs);

    const explanation = generateExplanation(solveFor, allInputs, value);

    return {
        value,
        standardDeviation: stdDev,
        annualizedVolatility: annualVol,
        explanation,
    };
}

function generateExplanation(solveFor: VolatilityVariable, inputs: VolatilityInputs, result: number): string {
    switch (solveFor) {
        case 'volatility':
            return `The annualized volatility is ${result.toFixed(2)}%, indicating ${result > 30 ? 'high' : result > 15 ? 'moderate' : 'low'} price variability.`;
        case 'standardDeviation':
            return `The standard deviation of returns is ${result.toFixed(4)}, which annualizes to ${(result * Math.sqrt(252) * 100).toFixed(2)}% volatility.`;
        case 'meanReturn':
            return `The average return is ${result.toFixed(4)} (${(result * 100).toFixed(2)}%).`;
        default:
            return '';
    }
}

export const volatilityVariables = {
    volatility: { label: 'Annualized Volatility', unit: '%', placeholder: '20' },
    standardDeviation: { label: 'Standard Deviation', unit: '', placeholder: '0.0126' },
    meanReturn: { label: 'Mean Return', unit: '%', placeholder: '0.05' },
} as const;
