import { binarySearch, newtonMethod, numericalDerivative } from './solver-utils';

export type CompoundInterestVariable =
    | 'finalAmount'
    | 'principal'
    | 'rate'
    | 'years'
    | 'contribution';

export interface CompoundInterestInputs {
    finalAmount?: number;
    principal?: number;
    rate?: number; // Annual rate as percentage (e.g., 7.5 for 7.5%)
    years?: number;
    contribution?: number; // Monthly contribution
    frequency?: number; // Compounding frequency (default 12 for monthly)
}

export interface CompoundInterestResult {
    value: number;
    totalContributions: number;
    interestEarned: number;
    explanation: string;
}

/**
 * Compound Interest Calculator with variable solving
 * 
 * Formula: FV = P(1 + r/n)^(nt) + PMT × [((1 + r/n)^(nt) - 1) / (r/n)]
 * 
 * Where:
 * - FV = Future Value (final amount)
 * - P = Principal (initial amount)
 * - r = Annual interest rate (as decimal)
 * - n = Compounding frequency (times per year)
 * - t = Time in years
 * - PMT = Regular contribution amount
 */

/**
 * Calculate future value (standard calculation)
 */
function solveFinalAmount(inputs: CompoundInterestInputs): number {
    const { principal = 0, rate = 0, years = 0, contribution = 0, frequency = 12 } = inputs;
    const r = rate / 100; // Convert percentage to decimal
    const n = frequency;
    const t = years;
    const P = principal;
    const PMT = contribution;

    // Future value of principal
    const FV_principal = P * Math.pow(1 + r / n, n * t);

    // Future value of contributions
    let FV_contributions = 0;
    if (PMT > 0 && r > 0) {
        const monthlyRate = r / 12;
        const months = t * 12;
        FV_contributions = PMT * ((Math.pow(1 + monthlyRate, months) - 1) / monthlyRate);
    } else if (PMT > 0) {
        // If rate is 0, contributions just add up
        FV_contributions = PMT * 12 * t;
    }

    return FV_principal + FV_contributions;
}

/**
 * Calculate required principal
 */
function solvePrincipal(inputs: CompoundInterestInputs): number {
    const { finalAmount = 0, rate = 0, years = 0, contribution = 0, frequency = 12 } = inputs;
    const r = rate / 100;
    const n = frequency;
    const t = years;
    const FV = finalAmount;
    const PMT = contribution;

    // Calculate FV of contributions
    let FV_contributions = 0;
    if (PMT > 0 && r > 0) {
        const monthlyRate = r / 12;
        const months = t * 12;
        FV_contributions = PMT * ((Math.pow(1 + monthlyRate, months) - 1) / monthlyRate);
    } else if (PMT > 0) {
        FV_contributions = PMT * 12 * t;
    }

    // Solve for P: P = (FV - FV_contributions) / (1 + r/n)^(nt)
    const P = (FV - FV_contributions) / Math.pow(1 + r / n, n * t);

    return P;
}

/**
 * Calculate required interest rate
 * Uses iterative method as there's no closed-form solution
 */
function solveRate(inputs: CompoundInterestInputs): number | null {
    const { finalAmount = 0, principal = 0, years = 0, contribution = 0, frequency = 12 } = inputs;

    // Function to minimize: FV_calculated - FV_target = 0
    const f = (ratePercent: number) => {
        const result = solveFinalAmount({
            principal,
            rate: ratePercent,
            years,
            contribution,
            frequency,
        });
        return result - finalAmount;
    };

    // Try binary search first (more robust)
    const result = binarySearch(f, 0, 0, 100, 0.001, 200);

    if (result !== null && result >= 0 && result <= 100) {
        return result;
    }

    // Fallback to Newton's method
    const fPrime = (ratePercent: number) => numericalDerivative(f, ratePercent);
    const newtonResult = newtonMethod(f, fPrime, 7, 0.001, 100);

    if (newtonResult !== null && newtonResult >= 0 && newtonResult <= 100) {
        return newtonResult;
    }

    return null;
}

/**
 * Calculate required time period
 */
function solveYears(inputs: CompoundInterestInputs): number | null {
    const { finalAmount = 0, principal = 0, rate = 0, contribution = 0, frequency = 12 } = inputs;

    // For simple case (no contributions), we can solve directly
    if (contribution === 0 && principal > 0 && rate > 0) {
        const r = rate / 100;
        const n = frequency;
        const t = Math.log(finalAmount / principal) / (n * Math.log(1 + r / n));
        return t;
    }

    // With contributions, use iterative method
    const f = (years: number) => {
        const result = solveFinalAmount({
            principal,
            rate,
            years,
            contribution,
            frequency,
        });
        return result - finalAmount;
    };

    // Binary search for years (0 to 100 years)
    const result = binarySearch(f, 0, 0, 100, 0.01, 200);

    return result;
}

/**
 * Calculate required monthly contribution
 */
function solveContribution(inputs: CompoundInterestInputs): number {
    const { finalAmount = 0, principal = 0, rate = 0, years = 0, frequency = 12 } = inputs;
    const r = rate / 100;
    const n = frequency;
    const t = years;
    const P = principal;
    const FV = finalAmount;

    // Calculate FV of principal
    const FV_principal = P * Math.pow(1 + r / n, n * t);

    // Solve for PMT
    if (r === 0) {
        // If rate is 0, PMT = (FV - P) / (12 * t)
        return (FV - P) / (12 * t);
    }

    const monthlyRate = r / 12;
    const months = t * 12;
    const PMT = (FV - FV_principal) * monthlyRate / (Math.pow(1 + monthlyRate, months) - 1);

    return PMT;
}

/**
 * Main solver function
 */
export function solveCompoundInterest(
    solveFor: CompoundInterestVariable,
    inputs: CompoundInterestInputs
): CompoundInterestResult | null {
    let value: number | null = null;

    switch (solveFor) {
        case 'finalAmount':
            value = solveFinalAmount(inputs);
            break;
        case 'principal':
            value = solvePrincipal(inputs);
            break;
        case 'rate':
            value = solveRate(inputs);
            break;
        case 'years':
            value = solveYears(inputs);
            break;
        case 'contribution':
            value = solveContribution(inputs);
            break;
    }

    if (value === null || !isFinite(value) || value < 0) {
        return null;
    }

    // Calculate additional metrics
    const allInputs = { ...inputs, [solveFor]: value };
    const finalAmount = solveFor === 'finalAmount' ? value : solveFinalAmount(allInputs);
    const principal = allInputs.principal || 0;
    const contribution = allInputs.contribution || 0;
    const years = allInputs.years || 0;

    const totalContributions = principal + (contribution * 12 * years);
    const interestEarned = finalAmount - totalContributions;

    // Generate explanation
    const explanation = generateExplanation(solveFor, allInputs, value);

    return {
        value,
        totalContributions,
        interestEarned,
        explanation,
    };
}

/**
 * Generate human-readable explanation
 */
function generateExplanation(
    solveFor: CompoundInterestVariable,
    inputs: CompoundInterestInputs,
    result: number
): string {
    const { principal, rate, years, contribution, frequency = 12 } = inputs;

    const freqText = frequency === 12 ? 'monthly' : frequency === 4 ? 'quarterly' : frequency === 1 ? 'annually' : `${frequency} times per year`;

    switch (solveFor) {
        case 'finalAmount':
            return `Starting with $${principal?.toLocaleString()} and contributing $${contribution?.toLocaleString()}/month at ${rate}% annual interest (compounded ${freqText}) for ${years} years will grow to $${result.toLocaleString(undefined, { maximumFractionDigits: 2 })}.`;

        case 'principal':
            return `To reach $${inputs.finalAmount?.toLocaleString()} in ${years} years with ${rate}% interest and $${contribution?.toLocaleString()}/month contributions, you need to start with $${result.toLocaleString(undefined, { maximumFractionDigits: 2 })}.`;

        case 'rate':
            return `To grow from $${principal?.toLocaleString()} to $${inputs.finalAmount?.toLocaleString()} in ${years} years with $${contribution?.toLocaleString()}/month contributions, you need an annual return of ${result.toFixed(2)}%.`;

        case 'years':
            return `Starting with $${principal?.toLocaleString()} and contributing $${contribution?.toLocaleString()}/month at ${rate}% annual interest, it will take ${result.toFixed(1)} years to reach $${inputs.finalAmount?.toLocaleString()}.`;

        case 'contribution':
            return `To reach $${inputs.finalAmount?.toLocaleString()} in ${years} years starting with $${principal?.toLocaleString()} at ${rate}% interest, you need to contribute $${result.toLocaleString(undefined, { maximumFractionDigits: 2 })}/month.`;

        default:
            return '';
    }
}

/**
 * Variable metadata for UI
 */
export const compoundInterestVariables = {
    finalAmount: {
        label: 'Final Amount',
        description: 'The total value at the end of the investment period',
        unit: '$',
        placeholder: '100000',
    },
    principal: {
        label: 'Principal',
        description: 'The initial investment amount',
        unit: '$',
        placeholder: '10000',
    },
    rate: {
        label: 'Annual Interest Rate',
        description: 'The yearly return rate as a percentage',
        unit: '%',
        placeholder: '7.5',
    },
    years: {
        label: 'Time Period',
        description: 'The number of years to invest',
        unit: 'years',
        placeholder: '10',
    },
    contribution: {
        label: 'Monthly Contribution',
        description: 'Additional amount invested each month',
        unit: '$',
        placeholder: '500',
    },
} as const;
