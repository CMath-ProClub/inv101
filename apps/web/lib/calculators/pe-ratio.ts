export type PERatioVariable = 'peRatio' | 'stockPrice' | 'earningsPerShare';

export interface PERatioInputs {
    peRatio?: number;
    stockPrice?: number;
    earningsPerShare?: number;
}

export interface PERatioResult {
    value: number;
    explanation: string;
}

/**
 * P/E Ratio Calculator
 * Formula: P/E Ratio = Stock Price / Earnings Per Share
 */

function solvePERatio(inputs: PERatioInputs): number {
    const { stockPrice = 0, earningsPerShare = 0 } = inputs;
    if (earningsPerShare === 0) return 0;
    return stockPrice / earningsPerShare;
}

function solveStockPrice(inputs: PERatioInputs): number {
    const { peRatio = 0, earningsPerShare = 0 } = inputs;
    return peRatio * earningsPerShare;
}

function solveEarningsPerShare(inputs: PERatioInputs): number {
    const { peRatio = 0, stockPrice = 0 } = inputs;
    if (peRatio === 0) return 0;
    return stockPrice / peRatio;
}

export function solvePERatioCalculator(
    solveFor: PERatioVariable,
    inputs: PERatioInputs
): PERatioResult | null {
    let value: number;

    switch (solveFor) {
        case 'peRatio':
            value = solvePERatio(inputs);
            break;
        case 'stockPrice':
            value = solveStockPrice(inputs);
            break;
        case 'earningsPerShare':
            value = solveEarningsPerShare(inputs);
            break;
    }

    if (!isFinite(value) || value < 0) return null;

    const allInputs = { ...inputs, [solveFor]: value };
    const explanation = generateExplanation(solveFor, allInputs, value);

    return { value, explanation };
}

function generateExplanation(solveFor: PERatioVariable, inputs: PERatioInputs, result: number): string {
    const { stockPrice, earningsPerShare, peRatio } = inputs;

    switch (solveFor) {
        case 'peRatio':
            return `A stock priced at $${stockPrice?.toFixed(2)} with EPS of $${earningsPerShare?.toFixed(2)} has a P/E ratio of ${result.toFixed(2)}.`;
        case 'stockPrice':
            return `With a P/E ratio of ${peRatio} and EPS of $${earningsPerShare?.toFixed(2)}, the stock price should be $${result.toFixed(2)}.`;
        case 'earningsPerShare':
            return `A stock priced at $${stockPrice?.toFixed(2)} with a P/E of ${peRatio} has earnings per share of $${result.toFixed(2)}.`;
        default:
            return '';
    }
}

export const peRatioVariables = {
    peRatio: { label: 'P/E Ratio', unit: '', placeholder: '15' },
    stockPrice: { label: 'Stock Price', unit: '$', placeholder: '150' },
    earningsPerShare: { label: 'Earnings Per Share', unit: '$', placeholder: '10' },
} as const;
