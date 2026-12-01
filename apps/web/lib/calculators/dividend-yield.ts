export type DividendYieldVariable = 'dividendYield' | 'annualDividend' | 'stockPrice';

export interface DividendYieldInputs {
    dividendYield?: number; // As percentage
    annualDividend?: number;
    stockPrice?: number;
}

export interface DividendYieldResult {
    value: number;
    explanation: string;
}

/**
 * Dividend Yield Calculator
 * Formula: Dividend Yield = (Annual Dividend / Stock Price) × 100
 */

function solveDividendYield(inputs: DividendYieldInputs): number {
    const { annualDividend = 0, stockPrice = 0 } = inputs;
    if (stockPrice === 0) return 0;
    return (annualDividend / stockPrice) * 100;
}

function solveAnnualDividend(inputs: DividendYieldInputs): number {
    const { dividendYield = 0, stockPrice = 0 } = inputs;
    return stockPrice * (dividendYield / 100);
}

function solveStockPrice(inputs: DividendYieldInputs): number {
    const { dividendYield = 0, annualDividend = 0 } = inputs;
    if (dividendYield === 0) return 0;
    return annualDividend / (dividendYield / 100);
}

export function solveDividendYieldCalculator(
    solveFor: DividendYieldVariable,
    inputs: DividendYieldInputs
): DividendYieldResult | null {
    let value: number;

    switch (solveFor) {
        case 'dividendYield':
            value = solveDividendYield(inputs);
            break;
        case 'annualDividend':
            value = solveAnnualDividend(inputs);
            break;
        case 'stockPrice':
            value = solveStockPrice(inputs);
            break;
    }

    if (!isFinite(value) || value < 0) return null;

    const allInputs = { ...inputs, [solveFor]: value };
    const explanation = generateExplanation(solveFor, allInputs, value);

    return { value, explanation };
}

function generateExplanation(solveFor: DividendYieldVariable, inputs: DividendYieldInputs, result: number): string {
    const { annualDividend, stockPrice, dividendYield } = inputs;

    switch (solveFor) {
        case 'dividendYield':
            return `A stock priced at $${stockPrice?.toFixed(2)} paying $${annualDividend?.toFixed(2)} annually has a dividend yield of ${result.toFixed(2)}%.`;
        case 'annualDividend':
            return `A stock priced at $${stockPrice?.toFixed(2)} with a ${dividendYield}% yield pays $${result.toFixed(2)} in annual dividends.`;
        case 'stockPrice':
            return `To achieve a ${dividendYield}% yield with $${annualDividend?.toFixed(2)} annual dividends, the stock price should be $${result.toFixed(2)}.`;
        default:
            return '';
    }
}

export const dividendYieldVariables = {
    dividendYield: { label: 'Dividend Yield', unit: '%', placeholder: '3.5' },
    annualDividend: { label: 'Annual Dividend', unit: '$', placeholder: '2.50' },
    stockPrice: { label: 'Stock Price', unit: '$', placeholder: '75' },
} as const;
