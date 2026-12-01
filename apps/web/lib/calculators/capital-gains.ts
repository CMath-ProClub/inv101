export type CapitalGainsVariable = 'taxOwed' | 'capitalGain' | 'taxRate' | 'purchasePrice' | 'salePrice';

export interface CapitalGainsInputs {
    taxOwed?: number;
    capitalGain?: number;
    taxRate?: number; // As percentage
    purchasePrice?: number;
    salePrice?: number;
    holdingPeriod?: 'short' | 'long'; // Short-term or long-term
}

export interface CapitalGainsResult {
    value: number;
    capitalGain: number;
    netProceeds: number;
    explanation: string;
}

function solveTaxOwed(inputs: CapitalGainsInputs): number {
    const { capitalGain = 0, taxRate = 0 } = inputs;
    return capitalGain * (taxRate / 100);
}

function solveCapitalGain(inputs: CapitalGainsInputs): number {
    const { taxOwed, taxRate, purchasePrice, salePrice } = inputs;

    if (taxOwed !== undefined && taxRate !== undefined && taxRate > 0) {
        return taxOwed / (taxRate / 100);
    }

    if (purchasePrice !== undefined && salePrice !== undefined) {
        return salePrice - purchasePrice;
    }

    return 0;
}

function solveTaxRate(inputs: CapitalGainsInputs): number {
    const { taxOwed = 0, capitalGain = 0 } = inputs;
    if (capitalGain === 0) return 0;
    return (taxOwed / capitalGain) * 100;
}

function solvePurchasePrice(inputs: CapitalGainsInputs): number {
    const { salePrice = 0, capitalGain = 0 } = inputs;
    return salePrice - capitalGain;
}

function solveSalePrice(inputs: CapitalGainsInputs): number {
    const { purchasePrice = 0, capitalGain = 0 } = inputs;
    return purchasePrice + capitalGain;
}

export function solveCapitalGains(
    solveFor: CapitalGainsVariable,
    inputs: CapitalGainsInputs
): CapitalGainsResult | null {
    let value: number;

    switch (solveFor) {
        case 'taxOwed':
            value = solveTaxOwed(inputs);
            break;
        case 'capitalGain':
            value = solveCapitalGain(inputs);
            break;
        case 'taxRate':
            value = solveTaxRate(inputs);
            break;
        case 'purchasePrice':
            value = solvePurchasePrice(inputs);
            break;
        case 'salePrice':
            value = solveSalePrice(inputs);
            break;
    }

    if (!isFinite(value)) return null;

    const allInputs = { ...inputs, [solveFor]: value };
    const capitalGain = allInputs.capitalGain || solveCapitalGain(allInputs);
    const taxOwed = allInputs.taxOwed || solveTaxOwed(allInputs);
    const salePrice = allInputs.salePrice || solveSalePrice(allInputs);
    const netProceeds = salePrice - taxOwed;

    const explanation = generateExplanation(solveFor, allInputs, value);

    return {
        value,
        capitalGain,
        netProceeds,
        explanation,
    };
}

function generateExplanation(solveFor: CapitalGainsVariable, inputs: CapitalGainsInputs, result: number): string {
    const { capitalGain, taxRate, holdingPeriod, purchasePrice, salePrice } = inputs;
    const term = holdingPeriod === 'short' ? 'short-term' : 'long-term';

    switch (solveFor) {
        case 'taxOwed':
            return `A $${capitalGain?.toLocaleString()} ${term} capital gain taxed at ${taxRate}% results in $${result.toLocaleString(undefined, { maximumFractionDigits: 2 })} tax owed.`;
        case 'capitalGain':
            return `Selling at $${salePrice?.toLocaleString()} after buying at $${purchasePrice?.toLocaleString()} results in a $${result.toLocaleString(undefined, { maximumFractionDigits: 2 })} capital gain.`;
        case 'taxRate':
            return `Owing $${inputs.taxOwed?.toLocaleString()} in taxes on a $${capitalGain?.toLocaleString()} gain represents a ${result.toFixed(2)}% tax rate.`;
        case 'purchasePrice':
            return `To have a $${capitalGain?.toLocaleString()} gain when selling at $${salePrice?.toLocaleString()}, purchase price was $${result.toLocaleString(undefined, { maximumFractionDigits: 2 })}.`;
        case 'salePrice':
            return `To achieve a $${capitalGain?.toLocaleString()} gain from a $${purchasePrice?.toLocaleString()} purchase, sell at $${result.toLocaleString(undefined, { maximumFractionDigits: 2 })}.`;
        default:
            return '';
    }
}

export const capitalGainsVariables = {
    taxOwed: { label: 'Tax Owed', unit: '$', placeholder: '3000' },
    capitalGain: { label: 'Capital Gain', unit: '$', placeholder: '20000' },
    taxRate: { label: 'Tax Rate', unit: '%', placeholder: '15' },
    purchasePrice: { label: 'Purchase Price', unit: '$', placeholder: '50000' },
    salePrice: { label: 'Sale Price', unit: '$', placeholder: '70000' },
} as const;
