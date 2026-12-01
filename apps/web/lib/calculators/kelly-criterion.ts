export type KellyVariable = 'kellyPercent' | 'winProbability' | 'winLossRatio';

export interface KellyInputs {
    kellyPercent?: number;
    winProbability?: number; // As percentage (0-100)
    winLossRatio?: number; // Average win / average loss
}

export interface KellyResult {
    value: number;
    kellyPercent: number;
    halfKelly: number;
    quarterKelly: number;
    explanation: string;
}

/**
 * Kelly Criterion Calculator
 * Formula: Kelly % = (Win Probability × Win/Loss Ratio - (1 - Win Probability)) / Win/Loss Ratio
 * Or: Kelly % = (p × b - q) / b
 * Where: p = win probability, q = loss probability (1-p), b = win/loss ratio
 */

function solveKellyPercent(inputs: KellyInputs): number {
    const { winProbability = 0, winLossRatio = 0 } = inputs;
    const p = winProbability / 100;
    const q = 1 - p;
    const b = winLossRatio;

    if (b === 0) return 0;

    const kelly = (p * b - q) / b;
    return Math.max(0, kelly * 100); // Return as percentage, min 0
}

function solveWinProbability(inputs: KellyInputs): number {
    const { kellyPercent = 0, winLossRatio = 0 } = inputs;
    const k = kellyPercent / 100;
    const b = winLossRatio;

    // From: k = (p × b - (1-p)) / b
    // Solve for p: p = (k × b + 1) / (b + 1)
    const p = (k * b + 1) / (b + 1);
    return Math.max(0, Math.min(100, p * 100)); // Clamp to 0-100%
}

function solveWinLossRatio(inputs: KellyInputs): number {
    const { kellyPercent = 0, winProbability = 0 } = inputs;
    const k = kellyPercent / 100;
    const p = winProbability / 100;
    const q = 1 - p;

    // From: k = (p × b - q) / b
    // Solve for b: b = q / (p - k)
    if (p - k === 0) return 0;

    const b = q / (p - k);
    return Math.max(0, b);
}

export function solveKellyCriterion(
    solveFor: KellyVariable,
    inputs: KellyInputs
): KellyResult | null {
    let value: number;

    switch (solveFor) {
        case 'kellyPercent':
            value = solveKellyPercent(inputs);
            break;
        case 'winProbability':
            value = solveWinProbability(inputs);
            break;
        case 'winLossRatio':
            value = solveWinLossRatio(inputs);
            break;
    }

    if (!isFinite(value) || value < 0) return null;

    const allInputs = { ...inputs, [solveFor]: value };
    const kellyPercent = allInputs.kellyPercent || solveKellyPercent(allInputs);
    const halfKelly = kellyPercent / 2;
    const quarterKelly = kellyPercent / 4;

    const explanation = generateExplanation(solveFor, allInputs, value);

    return {
        value,
        kellyPercent,
        halfKelly,
        quarterKelly,
        explanation
    };
}

function generateExplanation(solveFor: KellyVariable, inputs: KellyInputs, result: number): string {
    const { winProbability, winLossRatio, kellyPercent } = inputs;

    switch (solveFor) {
        case 'kellyPercent':
            return `With a ${winProbability}% win probability and ${winLossRatio?.toFixed(2)}:1 win/loss ratio, the Kelly Criterion suggests risking ${result.toFixed(2)}% of your capital.`;
        case 'winProbability':
            return `To justify a ${kellyPercent}% Kelly bet with a ${winLossRatio?.toFixed(2)}:1 win/loss ratio, you need a ${result.toFixed(2)}% win probability.`;
        case 'winLossRatio':
            return `With a ${winProbability}% win probability and ${kellyPercent}% Kelly bet, your average win should be ${result.toFixed(2)}x your average loss.`;
        default:
            return '';
    }
}

export const kellyVariables = {
    kellyPercent: { label: 'Kelly Percentage', unit: '%', placeholder: '10' },
    winProbability: { label: 'Win Probability', unit: '%', placeholder: '60' },
    winLossRatio: { label: 'Win/Loss Ratio', unit: ':1', placeholder: '2' },
} as const;
