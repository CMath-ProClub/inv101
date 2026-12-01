import { binarySearch } from './solver-utils';

export type ROIVariable = 'roi' | 'initialInvestment' | 'finalValue' | 'gain';

export interface ROIInputs {
    roi?: number; // ROI as percentage
    initialInvestment?: number;
    finalValue?: number;
    gain?: number;
}

export interface ROIResult {
    value: number;
    roi: number;
    gain: number;
    explanation: string;
}

/**
 * ROI Calculator with variable solving
 * 
 * Formula: ROI = ((Final Value - Initial Investment) / Initial Investment) × 100
 * Or: Gain = Final Value - Initial Investment
 */

function solveROI(inputs: ROIInputs): number {
    const { initialInvestment = 0, finalValue = 0 } = inputs;
    const gain = finalValue - initialInvestment;
    return (gain / initialInvestment) * 100;
}

function solveInitialInvestment(inputs: ROIInputs): number {
    const { roi = 0, finalValue, gain } = inputs;

    if (finalValue !== undefined) {
        // From ROI and Final Value: Initial = Final / (1 + ROI/100)
        return finalValue / (1 + roi / 100);
    }

    if (gain !== undefined) {
        // From ROI and Gain: Initial = Gain / (ROI/100)
        return gain / (roi / 100);
    }

    return 0;
}

function solveFinalValue(inputs: ROIInputs): number {
    const { roi = 0, initialInvestment = 0, gain } = inputs;

    if (gain !== undefined) {
        return initialInvestment + gain;
    }

    // From ROI: Final = Initial × (1 + ROI/100)
    return initialInvestment * (1 + roi / 100);
}

function solveGain(inputs: ROIInputs): number {
    const { roi = 0, initialInvestment = 0, finalValue } = inputs;

    if (finalValue !== undefined) {
        return finalValue - initialInvestment;
    }

    // From ROI: Gain = Initial × (ROI/100)
    return initialInvestment * (roi / 100);
}

export function solveROICalculator(
    solveFor: ROIVariable,
    inputs: ROIInputs
): ROIResult | null {
    let value: number;

    switch (solveFor) {
        case 'roi':
            value = solveROI(inputs);
            break;
        case 'initialInvestment':
            value = solveInitialInvestment(inputs);
            break;
        case 'finalValue':
            value = solveFinalValue(inputs);
            break;
        case 'gain':
            value = solveGain(inputs);
            break;
    }

    if (!isFinite(value)) {
        return null;
    }

    // Calculate all values for result
    const allInputs = { ...inputs, [solveFor]: value };
    const initialInvestment = allInputs.initialInvestment || solveInitialInvestment(allInputs);
    const finalValue = allInputs.finalValue || solveFinalValue(allInputs);
    const gain = finalValue - initialInvestment;
    const roi = (gain / initialInvestment) * 100;

    const explanation = generateExplanation(solveFor, allInputs, value);

    return {
        value,
        roi,
        gain,
        explanation,
    };
}

function generateExplanation(solveFor: ROIVariable, inputs: ROIInputs, result: number): string {
    const { initialInvestment, finalValue, roi, gain } = inputs;

    switch (solveFor) {
        case 'roi':
            return `An investment of $${initialInvestment?.toLocaleString()} that grows to $${finalValue?.toLocaleString()} has an ROI of ${result.toFixed(2)}%.`;

        case 'initialInvestment':
            if (inputs.finalValue !== undefined) {
                return `To achieve a ${roi}% ROI and reach $${inputs.finalValue.toLocaleString()}, you need to invest $${result.toLocaleString(undefined, { maximumFractionDigits: 2 })}.`;
            }
            return `To gain $${gain?.toLocaleString()} with a ${roi}% ROI, you need to invest $${result.toLocaleString(undefined, { maximumFractionDigits: 2 })}.`;

        case 'finalValue':
            return `An initial investment of $${initialInvestment?.toLocaleString()} with a ${roi}% ROI will grow to $${result.toLocaleString(undefined, { maximumFractionDigits: 2 })}.`;

        case 'gain':
            return `A ${roi}% ROI on $${initialInvestment?.toLocaleString()} results in a gain of $${result.toLocaleString(undefined, { maximumFractionDigits: 2 })}.`;

        default:
            return '';
    }
}

export const roiVariables = {
    roi: {
        label: 'ROI Percentage',
        description: 'Return on investment as a percentage',
        unit: '%',
        placeholder: '25',
    },
    initialInvestment: {
        label: 'Initial Investment',
        description: 'The amount you invested',
        unit: '$',
        placeholder: '10000',
    },
    finalValue: {
        label: 'Final Value',
        description: 'The total value after the investment period',
        unit: '$',
        placeholder: '12500',
    },
    gain: {
        label: 'Gain/Loss',
        description: 'The profit or loss from the investment',
        unit: '$',
        placeholder: '2500',
    },
} as const;
