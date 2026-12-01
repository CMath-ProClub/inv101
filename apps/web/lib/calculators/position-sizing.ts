export type PositionSizingVariable = 'positionSize' | 'accountSize' | 'riskPercent' | 'stopLossPercent';

export interface PositionSizingInputs {
    positionSize?: number; // Dollar amount to invest
    accountSize?: number; // Total account value
    riskPercent?: number; // Percentage of account to risk
    stopLossPercent?: number; // Stop loss percentage
}

export interface PositionSizingResult {
    value: number;
    sharesAtPrice?: number;
    dollarRisk: number;
    explanation: string;
}

/**
 * Position Sizing Calculator
 * 
 * Formula: Position Size = (Account Size × Risk %) / Stop Loss %
 */

function solvePositionSize(inputs: PositionSizingInputs): number {
    const { accountSize = 0, riskPercent = 0, stopLossPercent = 0 } = inputs;

    if (stopLossPercent === 0) return 0;

    return (accountSize * (riskPercent / 100)) / (stopLossPercent / 100);
}

function solveAccountSize(inputs: PositionSizingInputs): number {
    const { positionSize = 0, riskPercent = 0, stopLossPercent = 0 } = inputs;

    if (riskPercent === 0) return 0;

    return (positionSize * (stopLossPercent / 100)) / (riskPercent / 100);
}

function solveRiskPercent(inputs: PositionSizingInputs): number {
    const { positionSize = 0, accountSize = 0, stopLossPercent = 0 } = inputs;

    if (accountSize === 0) return 0;

    return ((positionSize * (stopLossPercent / 100)) / accountSize) * 100;
}

function solveStopLossPercent(inputs: PositionSizingInputs): number {
    const { positionSize = 0, accountSize = 0, riskPercent = 0 } = inputs;

    if (positionSize === 0) return 0;

    return ((accountSize * (riskPercent / 100)) / positionSize) * 100;
}

export function solvePositionSizing(
    solveFor: PositionSizingVariable,
    inputs: PositionSizingInputs
): PositionSizingResult | null {
    let value: number;

    switch (solveFor) {
        case 'positionSize':
            value = solvePositionSize(inputs);
            break;
        case 'accountSize':
            value = solveAccountSize(inputs);
            break;
        case 'riskPercent':
            value = solveRiskPercent(inputs);
            break;
        case 'stopLossPercent':
            value = solveStopLossPercent(inputs);
            break;
    }

    if (!isFinite(value) || value < 0) {
        return null;
    }

    const allInputs = { ...inputs, [solveFor]: value };
    const accountSize = allInputs.accountSize || solveAccountSize(allInputs);
    const riskPercent = allInputs.riskPercent || solveRiskPercent(allInputs);
    const dollarRisk = accountSize * (riskPercent / 100);

    const explanation = generateExplanation(solveFor, allInputs, value);

    return {
        value,
        dollarRisk,
        explanation,
    };
}

function generateExplanation(
    solveFor: PositionSizingVariable,
    inputs: PositionSizingInputs,
    result: number
): string {
    const { accountSize, riskPercent, stopLossPercent, positionSize } = inputs;

    switch (solveFor) {
        case 'positionSize':
            return `With a $${accountSize?.toLocaleString()} account, risking ${riskPercent}% with a ${stopLossPercent}% stop loss, your position size should be $${result.toLocaleString(undefined, { maximumFractionDigits: 2 })}.`;

        case 'accountSize':
            return `To take a $${positionSize?.toLocaleString()} position while risking ${riskPercent}% with a ${stopLossPercent}% stop loss, you need an account size of $${result.toLocaleString(undefined, { maximumFractionDigits: 2 })}.`;

        case 'riskPercent':
            return `A $${positionSize?.toLocaleString()} position with a ${stopLossPercent}% stop loss on a $${accountSize?.toLocaleString()} account represents ${result.toFixed(2)}% risk.`;

        case 'stopLossPercent':
            return `To risk ${riskPercent}% of your $${accountSize?.toLocaleString()} account with a $${positionSize?.toLocaleString()} position, set your stop loss at ${result.toFixed(2)}%.`;

        default:
            return '';
    }
}

export const positionSizingVariables = {
    positionSize: {
        label: 'Position Size',
        description: 'Dollar amount to invest in this trade',
        unit: '$',
        placeholder: '5000',
    },
    accountSize: {
        label: 'Account Size',
        description: 'Total value of your trading account',
        unit: '$',
        placeholder: '100000',
    },
    riskPercent: {
        label: 'Risk Percentage',
        description: 'Percentage of account to risk on this trade',
        unit: '%',
        placeholder: '2',
    },
    stopLossPercent: {
        label: 'Stop Loss Percentage',
        description: 'How far below entry to place stop loss',
        unit: '%',
        placeholder: '5',
    },
} as const;
