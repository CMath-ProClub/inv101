export type RetirementVariable = 'requiredSavings' | 'monthlyExpenses' | 'yearsInRetirement' | 'returnRate' | 'inflationRate';

export interface RetirementInputs {
    requiredSavings?: number;
    monthlyExpenses?: number;
    yearsInRetirement?: number;
    returnRate?: number; // Annual return as percentage
    inflationRate?: number; // Annual inflation as percentage
    withdrawalRate?: number; // Safe withdrawal rate as percentage (default 4%)
}

export interface RetirementResult {
    value: number;
    totalNeeded: number;
    annualExpenses: number;
    withdrawalRate: number;
    explanation: string;
}

import { binarySearch } from './solver-utils';

function solveRequiredSavings(inputs: RetirementInputs): number {
    const { monthlyExpenses = 0, withdrawalRate = 4 } = inputs;
    const annualExpenses = monthlyExpenses * 12;
    return annualExpenses / (withdrawalRate / 100);
}

function solveMonthlyExpenses(inputs: RetirementInputs): number {
    const { requiredSavings = 0, withdrawalRate = 4 } = inputs;
    const annualExpenses = requiredSavings * (withdrawalRate / 100);
    return annualExpenses / 12;
}

function solveYearsInRetirement(inputs: RetirementInputs): number | null {
    const { requiredSavings = 0, monthlyExpenses = 0, returnRate = 0, inflationRate = 0 } = inputs;

    // This is complex - using simplified calculation
    // Years = Savings / (Annual Expenses - Investment Growth)
    const annualExpenses = monthlyExpenses * 12;
    const realReturn = ((1 + returnRate / 100) / (1 + inflationRate / 100) - 1) * 100;

    if (realReturn <= 0) {
        return requiredSavings / annualExpenses;
    }

    // More complex calculation needed for positive real returns
    return null;
}

export function solveRetirement(
    solveFor: RetirementVariable,
    inputs: RetirementInputs
): RetirementResult | null {
    let value: number | null;

    switch (solveFor) {
        case 'requiredSavings':
            value = solveRequiredSavings(inputs);
            break;
        case 'monthlyExpenses':
            value = solveMonthlyExpenses(inputs);
            break;
        case 'yearsInRetirement':
            value = solveYearsInRetirement(inputs);
            break;
        case 'returnRate':
        case 'inflationRate':
            return null; // Complex iterative solving needed
    }

    if (value === null || !isFinite(value) || value < 0) return null;

    const allInputs = { ...inputs, [solveFor]: value };
    const requiredSavings = allInputs.requiredSavings || solveRequiredSavings(allInputs);
    const annualExpenses = (allInputs.monthlyExpenses || 0) * 12;
    const withdrawalRate = allInputs.withdrawalRate || 4;

    const explanation = generateExplanation(solveFor, allInputs, value);

    return {
        value,
        totalNeeded: requiredSavings,
        annualExpenses,
        withdrawalRate,
        explanation,
    };
}

function generateExplanation(solveFor: RetirementVariable, inputs: RetirementInputs, result: number): string {
    const { monthlyExpenses, withdrawalRate = 4, yearsInRetirement } = inputs;

    switch (solveFor) {
        case 'requiredSavings':
            return `To support $${monthlyExpenses?.toLocaleString()}/month in expenses using the ${withdrawalRate}% rule, you need $${result.toLocaleString(undefined, { maximumFractionDigits: 2 })} in savings.`;
        case 'monthlyExpenses':
            return `With $${inputs.requiredSavings?.toLocaleString()} in savings and a ${withdrawalRate}% withdrawal rate, you can spend $${result.toLocaleString(undefined, { maximumFractionDigits: 2 })}/month.`;
        case 'yearsInRetirement':
            return `Your savings should last approximately ${result.toFixed(1)} years at current spending levels.`;
        default:
            return '';
    }
}

export const retirementVariables = {
    requiredSavings: { label: 'Required Savings', unit: '$', placeholder: '1000000' },
    monthlyExpenses: { label: 'Monthly Expenses', unit: '$', placeholder: '4000' },
    yearsInRetirement: { label: 'Years in Retirement', unit: 'years', placeholder: '30' },
    returnRate: { label: 'Return Rate', unit: '%', placeholder: '5' },
    inflationRate: { label: 'Inflation Rate', unit: '%', placeholder: '3' },
} as const;
