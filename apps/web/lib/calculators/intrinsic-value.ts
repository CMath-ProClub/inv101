export type IntrinsicValueVariable = 'intrinsicValue' | 'freeCashFlow' | 'growthRate' | 'discountRate' | 'terminalGrowthRate';

export interface IntrinsicValueInputs {
    intrinsicValue?: number;
    freeCashFlow?: number; // Current year FCF
    growthRate?: number; // High growth rate for first 5 years (as percentage)
    discountRate?: number; // WACC or required return (as percentage)
    terminalGrowthRate?: number; // Perpetual growth rate (as percentage)
    projectionYears?: number; // Years of high growth (default 5)
    sharesOutstanding?: number; // For per-share calculation
}

export interface IntrinsicValueResult {
    value: number;
    perShare?: number;
    explanation: string;
}

import { binarySearch } from './solver-utils';

function solveIntrinsicValue(inputs: IntrinsicValueInputs): number {
    const {
        freeCashFlow = 0,
        growthRate = 0,
        discountRate = 0,
        terminalGrowthRate = 0,
        projectionYears = 5,
    } = inputs;

    const g = growthRate / 100;
    const r = discountRate / 100;
    const tg = terminalGrowthRate / 100;

    // Project cash flows for high growth period
    let presentValueHighGrowth = 0;
    for (let year = 1; year <= projectionYears; year++) {
        const fcf = freeCashFlow * Math.pow(1 + g, year);
        const pv = fcf / Math.pow(1 + r, year);
        presentValueHighGrowth += pv;
    }

    // Terminal value using Gordon Growth Model
    const terminalFCF = freeCashFlow * Math.pow(1 + g, projectionYears) * (1 + tg);
    const terminalValue = terminalFCF / (r - tg);
    const presentValueTerminal = terminalValue / Math.pow(1 + r, projectionYears);

    return presentValueHighGrowth + presentValueTerminal;
}

function solveFreeCashFlow(inputs: IntrinsicValueInputs): number {
    const {
        intrinsicValue = 0,
        growthRate = 0,
        discountRate = 0,
        terminalGrowthRate = 0,
        projectionYears = 5,
    } = inputs;

    // This requires solving: IV = f(FCF)
    // Use binary search
    const f = (fcf: number) => {
        return solveIntrinsicValue({ ...inputs, freeCashFlow: fcf }) - intrinsicValue;
    };

    const result = binarySearch(f, 0, 0, intrinsicValue, 0.01);
    return result || 0;
}

function solveGrowthRate(inputs: IntrinsicValueInputs): number | null {
    const { intrinsicValue = 0 } = inputs;

    const f = (rate: number) => {
        return solveIntrinsicValue({ ...inputs, growthRate: rate }) - intrinsicValue;
    };

    return binarySearch(f, 0, 0, 50, 0.01);
}

function solveDiscountRate(inputs: IntrinsicValueInputs): number | null {
    const { intrinsicValue = 0 } = inputs;

    const f = (rate: number) => {
        return solveIntrinsicValue({ ...inputs, discountRate: rate }) - intrinsicValue;
    };

    return binarySearch(f, 0, 1, 30, 0.01);
}

export function solveIntrinsicValueDCF(
    solveFor: IntrinsicValueVariable,
    inputs: IntrinsicValueInputs
): IntrinsicValueResult | null {
    let value: number | null;

    switch (solveFor) {
        case 'intrinsicValue':
            value = solveIntrinsicValue(inputs);
            break;
        case 'freeCashFlow':
            value = solveFreeCashFlow(inputs);
            break;
        case 'growthRate':
            value = solveGrowthRate(inputs);
            break;
        case 'discountRate':
            value = solveDiscountRate(inputs);
            break;
        case 'terminalGrowthRate':
            return null; // Complex iterative solving
    }

    if (value === null || !isFinite(value) || value < 0) return null;

    const allInputs = { ...inputs, [solveFor]: value };
    const intrinsicValue = solveIntrinsicValue(allInputs);
    const perShare = allInputs.sharesOutstanding ? intrinsicValue / allInputs.sharesOutstanding : undefined;

    const explanation = generateExplanation(solveFor, allInputs, value);

    return {
        value,
        perShare,
        explanation,
    };
}

function generateExplanation(solveFor: IntrinsicValueVariable, inputs: IntrinsicValueInputs, result: number): string {
    const { freeCashFlow, growthRate, discountRate, terminalGrowthRate, projectionYears = 5, sharesOutstanding } = inputs;

    switch (solveFor) {
        case 'intrinsicValue':
            const perShareText = sharesOutstanding ? ` ($${(result / sharesOutstanding).toFixed(2)}/share)` : '';
            return `With $${freeCashFlow?.toLocaleString()}M FCF growing at ${growthRate}% for ${projectionYears} years, then ${terminalGrowthRate}% perpetually, discounted at ${discountRate}%, intrinsic value is $${result.toLocaleString(undefined, { maximumFractionDigits: 2 })}M${perShareText}.`;
        case 'freeCashFlow':
            return `To justify a $${inputs.intrinsicValue?.toLocaleString()}M valuation with ${growthRate}% growth and ${discountRate}% discount rate, current FCF should be $${result.toLocaleString(undefined, { maximumFractionDigits: 2 })}M.`;
        case 'growthRate':
            return `To reach a $${inputs.intrinsicValue?.toLocaleString()}M valuation from $${freeCashFlow?.toLocaleString()}M FCF at ${discountRate}% discount rate, you need ${result.toFixed(2)}% growth.`;
        case 'discountRate':
            return `A $${inputs.intrinsicValue?.toLocaleString()}M valuation of $${freeCashFlow?.toLocaleString()}M FCF growing at ${growthRate}% implies a ${result.toFixed(2)}% discount rate.`;
        default:
            return '';
    }
}

export const intrinsicValueVariables = {
    intrinsicValue: { label: 'Intrinsic Value', unit: '$M', placeholder: '1000' },
    freeCashFlow: { label: 'Free Cash Flow', unit: '$M', placeholder: '100' },
    growthRate: { label: 'Growth Rate', unit: '%', placeholder: '15' },
    discountRate: { label: 'Discount Rate (WACC)', unit: '%', placeholder: '10' },
    terminalGrowthRate: { label: 'Terminal Growth Rate', unit: '%', placeholder: '3' },
} as const;
