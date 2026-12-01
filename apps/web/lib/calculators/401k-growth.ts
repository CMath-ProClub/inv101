export type K401Variable = 'finalBalance' | 'initialBalance' | 'annualContribution' | 'years' | 'returnRate';

export interface K401Inputs {
    finalBalance?: number;
    initialBalance?: number;
    annualContribution?: number;
    years?: number;
    returnRate?: number; // As percentage
    employerMatch?: number; // As percentage of contribution
}

export interface K401Result {
    value: number;
    totalContributions: number;
    employerContributions: number;
    investmentGains: number;
    explanation: string;
}

import { binarySearch } from './solver-utils';

function solveFinalBalance(inputs: K401Inputs): number {
    const { initialBalance = 0, annualContribution = 0, years = 0, returnRate = 0, employerMatch = 0 } = inputs;
    const r = returnRate / 100;
    const totalAnnualContribution = annualContribution * (1 + employerMatch / 100);

    // Future value of initial balance
    const fvInitial = initialBalance * Math.pow(1 + r, years);

    // Future value of annual contributions (annuity)
    let fvContributions = 0;
    if (r === 0) {
        fvContributions = totalAnnualContribution * years;
    } else {
        fvContributions = totalAnnualContribution * ((Math.pow(1 + r, years) - 1) / r);
    }

    return fvInitial + fvContributions;
}

function solveInitialBalance(inputs: K401Inputs): number {
    const { finalBalance = 0, annualContribution = 0, years = 0, returnRate = 0, employerMatch = 0 } = inputs;
    const r = returnRate / 100;
    const totalAnnualContribution = annualContribution * (1 + employerMatch / 100);

    let fvContributions = 0;
    if (r === 0) {
        fvContributions = totalAnnualContribution * years;
    } else {
        fvContributions = totalAnnualContribution * ((Math.pow(1 + r, years) - 1) / r);
    }

    return (finalBalance - fvContributions) / Math.pow(1 + r, years);
}

function solveAnnualContribution(inputs: K401Inputs): number {
    const { finalBalance = 0, initialBalance = 0, years = 0, returnRate = 0, employerMatch = 0 } = inputs;
    const r = returnRate / 100;
    const matchMultiplier = 1 + employerMatch / 100;

    const fvInitial = initialBalance * Math.pow(1 + r, years);
    const neededFromContributions = finalBalance - fvInitial;

    if (r === 0) {
        return neededFromContributions / (years * matchMultiplier);
    }

    const annuityFactor = (Math.pow(1 + r, years) - 1) / r;
    return neededFromContributions / (annuityFactor * matchMultiplier);
}

function solveYears(inputs: K401Inputs): number | null {
    const { finalBalance = 0, initialBalance = 0, annualContribution = 0, returnRate = 0, employerMatch = 0 } = inputs;

    const f = (years: number) => {
        return solveFinalBalance({ ...inputs, years }) - finalBalance;
    };

    return binarySearch(f, 0, 0, 100, 0.01);
}

function solveReturnRate(inputs: K401Inputs): number | null {
    const { finalBalance = 0, initialBalance = 0, annualContribution = 0, years = 0, employerMatch = 0 } = inputs;

    const f = (rate: number) => {
        return solveFinalBalance({ ...inputs, returnRate: rate }) - finalBalance;
    };

    return binarySearch(f, 0, 0, 30, 0.01);
}

export function solve401k(
    solveFor: K401Variable,
    inputs: K401Inputs
): K401Result | null {
    let value: number | null;

    switch (solveFor) {
        case 'finalBalance':
            value = solveFinalBalance(inputs);
            break;
        case 'initialBalance':
            value = solveInitialBalance(inputs);
            break;
        case 'annualContribution':
            value = solveAnnualContribution(inputs);
            break;
        case 'years':
            value = solveYears(inputs);
            break;
        case 'returnRate':
            value = solveReturnRate(inputs);
            break;
    }

    if (value === null || !isFinite(value) || value < 0) return null;

    const allInputs = { ...inputs, [solveFor]: value };
    const finalBalance = solveFinalBalance(allInputs);
    const years = allInputs.years || 0;
    const annualContribution = allInputs.annualContribution || 0;
    const employerMatch = allInputs.employerMatch || 0;
    const initialBalance = allInputs.initialBalance || 0;

    const totalPersonalContributions = annualContribution * years;
    const employerContributions = totalPersonalContributions * (employerMatch / 100);
    const totalContributions = initialBalance + totalPersonalContributions + employerContributions;
    const investmentGains = finalBalance - totalContributions;

    const explanation = generateExplanation(solveFor, allInputs, value);

    return {
        value,
        totalContributions,
        employerContributions,
        investmentGains,
        explanation,
    };
}

function generateExplanation(solveFor: K401Variable, inputs: K401Inputs, result: number): string {
    const { initialBalance, annualContribution, years, returnRate, employerMatch } = inputs;

    switch (solveFor) {
        case 'finalBalance':
            return `Starting with $${initialBalance?.toLocaleString()}, contributing $${annualContribution?.toLocaleString()}/year with ${employerMatch}% match at ${returnRate}% returns for ${years} years grows to $${result.toLocaleString(undefined, { maximumFractionDigits: 2 })}.`;
        case 'initialBalance':
            return `To reach $${inputs.finalBalance?.toLocaleString()} in ${years} years with $${annualContribution?.toLocaleString()}/year contributions, start with $${result.toLocaleString(undefined, { maximumFractionDigits: 2 })}.`;
        case 'annualContribution':
            return `To reach $${inputs.finalBalance?.toLocaleString()} in ${years} years, contribute $${result.toLocaleString(undefined, { maximumFractionDigits: 2 })}/year (before ${employerMatch}% match).`;
        case 'years':
            return `It will take ${result.toFixed(1)} years to reach $${inputs.finalBalance?.toLocaleString()} with these contributions and returns.`;
        case 'returnRate':
            return `You need an average annual return of ${result.toFixed(2)}% to reach your goal.`;
        default:
            return '';
    }
}

export const k401Variables = {
    finalBalance: { label: 'Final Balance', unit: '$', placeholder: '1000000' },
    initialBalance: { label: 'Initial Balance', unit: '$', placeholder: '50000' },
    annualContribution: { label: 'Annual Contribution', unit: '$', placeholder: '19500' },
    years: { label: 'Years', unit: 'years', placeholder: '30' },
    returnRate: { label: 'Return Rate', unit: '%', placeholder: '7' },
} as const;
